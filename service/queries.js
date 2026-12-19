'use strict';
const searchUsers = `query SearchUsers($query: String!, $first: Int!) {
    users: searchUsers(query: $query, first: $first) {
      nodes { id name path bio image { url } isDeleted isBlockedByMe hasBlockedMe }
    }
  }`;
const postFields = `
    id __typename
    ... on CompleteContentPost {
      title text publishedAt user { name path }
      assets {
        __typename
        ... on PostImageAsset { url }
        ... on PostGjirafaAsset { hasVideo thumbnailUrl thumbnail { url } previewStaticUrl duration timestamp }
        ... on PostGjirafaLivestreamAsset { thumbnailUrl }
        ... on PostYoutubeAsset { thumbnailUrl }
      }
    }
    ... on PreviewContentPost {
      title text publishedAt user { name path }
      assets {
        __typename
        ... on PostPreviewImageAsset { url }
        ... on PostPreviewGjirafaAsset { thumbnailUrl thumbnail { url } previewStaticUrl duration previewGjirafaAssetType: type }
        ... on PostPreviewYoutubeAsset { thumbnailUrl }
      }
    }
    ... on LimitedContentPost { publishedAt user { name path } }`;
const homeProgress = `query InProgressPosts($first: Int = 10, $after: String) {
    inProgressPosts: posts(first: $first, after: $after, filter: {type: IN_PROGRESS}, sort: {by: WATCHED_AT, order: DESC}) {
      nodes { ${postFields} }
    }
  }`;
const homeFeatured = `query FeaturedPosts($first: Int = 12, $after: String, $filter: FeaturedPostsFilter, $sort: PostSort) {
    featuredPosts(first: $first, after: $after, filter: $filter, sort: $sort) { pageInfo { hasNextPage endCursor } nodes { ${postFields} } }
  }`;
const postSummary = `query GetPostDetailPageQuery($id: ID!) {
    post(id: $id) { ${postFields} }
  }`;
const listPosts = `query ListProfileFeedPost($first: Int, $afterPost: String, $postFilter: PostFilter, $postSort: PostSort) {
    posts(first: $first, after: $afterPost, filter: $postFilter, sort: $postSort) {
      pageInfo { hasNextPage endCursor }
      nodes { ${postFields} }
    }
  }`;
const getMedia = `query GetPostDetailPageQuery($id: ID!) {
    post(id: $id) {
      id __typename
      ... on CompleteContentPost {
        assets {
          __typename
          ... on PostGjirafaAsset { gjirafaId timestamp duration hasVideo isDuplicateAudio videoStreamUrl audioStreamUrl audioStaticUrl }
          ... on PostGjirafaLivestreamAsset { playbackUrl }
          ... on PostBunnyAsset { url }
        }
      }
    }
  }`;
const subscriptions = `query ListSubscription($userId: ID!, $after: String, $first: Int!, $orderBy: SubscriptionOrderBy!) {
    subscriptions(userId: $userId, first: $first, after: $after, filter: {expired: false}, orderBy: $orderBy) {
      nodes { creator { id name path image { url } isDeleted hasBlockedMe } }
      pageInfo { hasNextPage endCursor }
    }
  }`;
const following = `query ListFollowing($userId: ID!, $after: String, $first: Int!) {
    following(userId: $userId, first: $first, after: $after, sortDirection: DESC) {
      nodes { creator { id name path image { url } isDeleted hasBlockedMe } }
      pageInfo { hasNextPage endCursor }
    }
  }`;
module.exports = {viewer:'query ActiveSessionUser { viewer { id } }', searchUsers, homeProgress, homeFeatured, postSummary, listPosts, getMedia, subscriptions, following};
