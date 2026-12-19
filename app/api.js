/* Operations used by the Herohero web client, with only the fields needed on TV. */
(function () {
  'use strict';
  var t = TVI18n.t;
  async function run(key, variables) {
    const body = await window.HeroAuth.query(key, variables);
    if (body.errors && body.errors.length || !body.data) {
      throw new Error(t('apiError'));
    }
    return body.data;
  }
  function secureURL(input) {
    try {
      const parsed = new URL(input);
      return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : '';
    } catch (e) { return ''; }
  }
  function playbackTimes(asset, video) {
    const durationSeconds = Number.isFinite(asset.duration) && asset.duration > 0 ? asset.duration : null;
    const pos = asset.timestamp;
    const usable = Number.isFinite(pos) && (video ? pos >= 3 : pos > 0) && (!durationSeconds || pos < durationSeconds);
    return {durationSeconds, progressSeconds: usable ? pos : null};
  }
  function postEntry(node) {
    const assets = node.assets || [];
    const medium = assets.find(a => a.__typename === 'PostGjirafaAsset' || a.__typename === 'PostPreviewGjirafaAsset');
    const still = a => a && secureURL((a.thumbnail && a.thumbnail.url) || a.thumbnailUrl || a.previewStaticUrl ||
      (/ImageAsset$/.test(a.__typename) && a.url));
    const image = still(medium) || assets.map(still).find(Boolean) || '';
    const times = playbackTimes(medium || {}, medium && medium.hasVideo);
    const text = node.text || '';
    const locked = node.__typename !== 'CompleteContentPost';
    const slug = (node.user || {}).path || '';
    return {
      id: node.id, slug, creator: (node.user || {}).name || '', locked,
      title: node.title || text.split('\n')[0].slice(0, 130) || (locked ? t('lockedPost') : t('post')),
      subtitle: (node.user || {}).name || '', description: text,
      image, durationSeconds: times.durationSeconds, progressSeconds: locked ? null : times.progressSeconds,
      date: node.publishedAt || '',
      webUrl: slug ? 'https://herohero.co/' + encodeURIComponent(slug) + '/post/' + encodeURIComponent(node.id) : ''
    };
  }
  function pageOfPosts(conn) {
    const items = (conn.nodes || []).filter(Boolean).map(postEntry);
    items.cursor = conn.pageInfo && conn.pageInfo.hasNextPage ? conn.pageInfo.endCursor : null;
    return items;
  }
  async function inProgress() {
    const data = await run('homeProgress', {first: 12, after: null});
    return pageOfPosts(data.inProgressPosts);
  }
  async function featured(cursor) {
    const data = await run('homeFeatured', {
      first: 12, after: cursor || null, filter: {hasVideoAsset: true, localization: TVI18n.language}, sort: {by: 'VIEWS', order: 'DESC'}
    });
    return pageOfPosts(data.featuredPosts);
  }
  async function postById(id) {
    if (typeof id !== 'string' || !id.trim()) return null;
    const data = await run('postSummary', {id});
    return data.post ? postEntry(data.post) : null;
  }
  async function search(query) {
    if (!query.trim()) return [];
    const data = await run('searchUsers', {query: query.trim(), first: 20});
    return data.users.nodes.filter(n => n && !n.isDeleted && !n.isBlockedByMe && !n.hasBlockedMe).map(n => ({
      id: n.id, slug: n.path, name: n.name, subtitle: n.bio || '', image: n.image ? secureURL(n.image.url) : ''
    }));
  }
  async function posts(creator, cursor) {
    const data = await run('listPosts', {
      first: 20, afterPost: cursor || null,
      postFilter: {creatorId: creator.id}, postSort: {by: 'PINNED_AT', order: 'DESC'}
    });
    return pageOfPosts(data.posts);
  }
  function playable(url, type) {
    const src = secureURL(url);
    if (!src) return null;
    const path = new URL(src).pathname;
    const mime = /\.m3u8$/i.test(path) ? 'application/vnd.apple.mpegurl'
      : /\.mp3$/i.test(path) ? 'audio/mpeg' : /\.m4a$/i.test(path) ? 'audio/mp4'
      : /\.mp4$/i.test(path) ? type + '/mp4' : '';
    return {url: src, type, mime};
  }
  async function media(post) {
    if (post.locked) return null;
    const result = await run('getMedia', {id: post.id});
    if (!result.post || result.post.__typename !== 'CompleteContentPost') return null;
    const assets = result.post.assets || [];
    for (const asset of assets) {
      let candidate;
      if (asset.__typename === 'PostGjirafaAsset') {
        candidate = asset.hasVideo ? playable(asset.videoStreamUrl, 'video') : playable(asset.audioStreamUrl || asset.audioStaticUrl, 'audio');
      } else if (asset.__typename === 'PostGjirafaLivestreamAsset') {
        candidate = playable(asset.playbackUrl, 'video');
      } else if (asset.__typename === 'PostBunnyAsset' && /\.(mp4|m3u8)(?:[?#]|$)/i.test(asset.url)) {
        candidate = playable(asset.url, 'video');
      }
      if (candidate) {
        candidate.live = asset.__typename === 'PostGjirafaLivestreamAsset';
        candidate.assetId = asset.gjirafaId || null;
        Object.assign(candidate, playbackTimes(asset, candidate.type === 'video'));
        return candidate;
      }
    }
    return null;
  }
  async function progress(post) {
    const current = await media(post);
    return current ? current.progressSeconds : null;
  }
  async function feed(cursor) {
    const userId = window.HeroAuth.userId;
    if (!userId) throw new Error(t('signInRequired'));
    const state = cursor || {subscriptions: null, following: null, seen: []};
    const seen = new Set(state.seen);
    const rows = [];
    let next = {};
    const sources = [
      {key:'subscriptions', options:{first: 20, orderBy: 'CREATOR_LAST_ACTIVITY'}, subtitle:t('subscribed')},
      {key:'following', options:{first: 8}, subtitle:t('following')}
    ];
    const responses = await Promise.all(sources.map(async ({key, options}) => {
      if (state[key] === false) return null;
      const data = await run(key, Object.assign({userId, after: state[key]}, options));
      return data[key];
    }));
    responses.forEach((conn, index) => {
      const {key, subtitle} = sources[index];
      next[key] = conn && conn.pageInfo.hasNextPage ? conn.pageInfo.endCursor : false;
      if (!conn) return;
      conn.nodes.forEach(node => {
        const c = node && node.creator;
        if (!c || c.isDeleted || c.hasBlockedMe || seen.has(c.id)) return;
        seen.add(c.id);
        rows.push({id: c.id, name: c.name, slug: c.path, image: c.image ? secureURL(c.image.url) : '', subtitle});
      });
    });
    next.seen = Array.from(seen);
    rows.cursor = next.subscriptions || next.following ? next : null;
    return rows;
  }
  window.HeroAPI = { search, posts, media, feed, progress, inProgress, featured, postById };
}());

