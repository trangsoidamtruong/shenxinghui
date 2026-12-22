import React, { useState } from 'react';
import { Check, Eye, Heart, Share2 } from 'lucide-react';
import {
  resolveLocalizedParagraphs,
  resolveLocalizedText,
  type ContactItem,
} from '../data/contactData';
import { soundFx } from '../utils/soundFx';

interface ContactPublicArticleProps {
  item: ContactItem;
  lang: 'VI' | 'EN' | 'SCN';
}

export const ContactPublicArticle: React.FC<ContactPublicArticleProps> = ({
  item,
  lang,
}) => {
  const isVI = lang === 'VI';
  const isSCN = lang === 'SCN';
  const titleText = resolveLocalizedText(item.title, lang);
  const accountName = resolveLocalizedText(item.account, lang);
  const initialChar = accountName ? accountName.charAt(0).toUpperCase() : 'P';
  const leadText = item.lead ? resolveLocalizedText(item.lead, lang) : '';
  const paragraphs = resolveLocalizedParagraphs(item.body, lang);
  const comments = item.comments ?? [];

  const [articleLiked, setArticleLiked] = useState(false);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [copiedLink, setCopiedLink] = useState(false);

  const toggleCommentLike = (key: string) => {
    soundFx.playSelect();
    setLikedMap((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleCopyShare = () => {
    soundFx.playSelect();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const baseArticleLikes = item.likes ?? 0;
  const displayedArticleLikes = baseArticleLikes + (articleLiked ? 1 : 0);

  const authorCreditLabel = isSCN
    ? `作者：${accountName}`
    : isVI
    ? `Tác giả: ${accountName}`
    : `By: ${accountName}`;

  const featuredCommentsTitle = isSCN
    ? '精选留言'
    : isVI
    ? 'Bình luận nổi bật'
    : 'Featured Comments';

  const pinnedPrefix = isSCN
    ? '（作者置顶）'
    : isVI
    ? '(OP đã ghim) '
    : '(Pinned by OP) ';

  const opSuffix = isSCN ? '（作者）' : ' (OP)';

  return (
    <article className="ct-pub-article">
      {/* 1. Article Full Title */}
      <h3 className="ct-pub-article-title">{titleText}</h3>

      <div className="ct-pub-article-rule" aria-hidden="true" />

      {/* 2. Author Byline Row (Avatar + Account Name + Share Action) */}
      <div className="ct-pub-article-byline-row">
        <div className="ct-pub-article-byline">
          <span
            className={`ct-pub-avatar ${
              item.avatar ? 'has-img' : 'is-emblem'
            }`}
            aria-hidden="true"
          >
            {item.avatar ? (
              <img
                src={item.avatar}
                alt=""
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="ct-pub-avatar-glyph">{initialChar}</span>
            )}
          </span>
          <span className="ct-pub-article-account">{accountName}</span>
        </div>

        <button
          type="button"
          className={`ct-pub-share-btn ${copiedLink ? 'is-copied' : ''}`}
          title={
            copiedLink
              ? isSCN
                ? '已复制链接'
                : isVI
                ? 'Đã sao chép liên kết'
                : 'Link copied'
              : isSCN
              ? '复制文章链接'
              : isVI
              ? 'Sao chép liên kết bài viết'
              : 'Copy article link'
          }
          aria-label={
            copiedLink
              ? isSCN
                ? '已复制链接'
                : isVI
                ? 'Đã sao chép liên kết'
                : 'Link copied'
              : isSCN
              ? '复制文章链接'
              : isVI
              ? 'Sao chép liên kết bài viết'
              : 'Copy article link'
          }
          onClick={handleCopyShare}
        >
          {copiedLink ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Share2 size={16} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* 3. Opening Lead Paragraph (above inline photo) */}
      {leadText && <p className="ct-pub-article-lead">{leadText}</p>}

      {/* 4. Inline Article Photo */}
      {item.banner && (
        <div className="ct-pub-article-hero">
          <img
            src={item.banner}
            alt={titleText}
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* 5. Remaining Body Paragraphs (below photo) */}
      <div className="ct-pub-article-body">
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      {/* Article Author & Views / Likes Meta Row */}
      <div className="ct-pub-article-footer">
        <div className="ct-pub-article-credit">{authorCreditLabel}</div>
        <div className="ct-pub-article-stats">
          {typeof item.views === 'number' && (
            <span className="ct-pub-stat-item">
              <Eye size={17} strokeWidth={1.7} aria-hidden="true" />
              <span>{item.views}</span>
            </span>
          )}

          <button
            type="button"
            className={`ct-pub-stat-btn ${articleLiked ? 'is-liked' : ''}`}
            aria-label={
              isSCN
                ? '点赞文章'
                : isVI
                ? 'Thích bài viết'
                : 'Like article'
            }
            aria-pressed={articleLiked}
            onClick={() => {
              soundFx.playSelect();
              setArticleLiked((prev) => !prev);
            }}
          >
            <Heart
              size={17}
              strokeWidth={1.7}
              fill={articleLiked ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span>{displayedArticleLikes}</span>
          </button>
        </div>
      </div>

      {/* Elevated Featured Comments Sheet */}
      {comments.length > 0 && (
        <section
          className="ct-pub-fc-sheet"
          aria-label={featuredCommentsTitle}
        >
          <div className="ct-pub-fc-header">
            <h4 className="ct-pub-fc-title">{featuredCommentsTitle}</h4>
          </div>

          <div className="ct-pub-fc-list">
            {comments.map((cm, idx) => {
              const commentKey = cm.id ?? `cm-${idx}`;
              const isLiked = Boolean(likedMap[commentKey]);
              const count = (cm.likes ?? 0) + (isLiked ? 1 : 0);
              const cmUser = resolveLocalizedText(cm.user, lang);
              const cmInitial =
                cmUser.replace(/^@/, '').charAt(0).toUpperCase() || 'U';
              const toneClass = cm.isOp
                ? 'is-emblem'
                : `is-tone-${cm.avatarTone ?? 'violet'}`;

              return (
                <div key={commentKey} className="ct-pub-fc-item">
                  {/* Comment Top Row */}
                  <div className="ct-pub-fc-row">
                    <div className="ct-pub-fc-user">
                      <span
                        className={`ct-pub-fc-avatar ${
                          cm.avatar ? 'has-img' : toneClass
                        }`}
                        aria-hidden="true"
                      >
                        {cm.avatar ? (
                          <img
                            src={cm.avatar}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span>{cmInitial}</span>
                        )}
                      </span>

                      <span className="ct-pub-fc-name">
                        {cm.pinned && (
                          <span className="ct-pub-fc-pinned">
                            {pinnedPrefix}
                          </span>
                        )}
                        {cmUser}
                        {cm.isOp ? opSuffix : ''}
                      </span>
                    </div>

                    <button
                      type="button"
                      className={`ct-pub-fc-like-btn ${isLiked ? 'is-liked' : ''}`}
                      aria-label={
                        isSCN
                          ? `点赞 ${cmUser} 的留言`
                          : isVI
                          ? `Thích bình luận của ${cmUser}`
                          : `Like ${cmUser}'s comment`
                      }
                      aria-pressed={isLiked}
                      onClick={() => toggleCommentLike(commentKey)}
                    >
                      <span>{count}</span>
                      <Heart
                        size={16}
                        strokeWidth={1.7}
                        fill={isLiked ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Comment Body */}
                  <p className="ct-pub-fc-text">
                    {resolveLocalizedText(cm.text, lang)}
                  </p>

                  {/* Nested OP Replies */}
                  {cm.replies && cm.replies.length > 0 && (
                    <div className="ct-pub-fc-replies">
                      {cm.replies.map((reply) => {
                        const replyLiked = Boolean(likedMap[reply.id]);
                        const replyCount = reply.likes + (replyLiked ? 1 : 0);
                        const replyAvatar =
                          reply.avatar || (reply.isOp ? item.avatar : undefined);
                        const replyUser = resolveLocalizedText(reply.user, lang);

                        return (
                          <div key={reply.id} className="ct-pub-fc-reply">
                            <div className="ct-pub-fc-row">
                              <div className="ct-pub-fc-user">
                                <span
                                  className={`ct-pub-fc-avatar ${
                                    replyAvatar ? 'has-img' : 'is-emblem'
                                  }`}
                                  aria-hidden="true"
                                >
                                  {replyAvatar ? (
                                    <img
                                      src={replyAvatar}
                                      alt=""
                                      loading="lazy"
                                      decoding="async"
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    <span>{initialChar}</span>
                                  )}
                                </span>

                                <span className="ct-pub-fc-name">
                                  {replyUser}
                                  {reply.isOp ? opSuffix : ''}
                                </span>
                              </div>

                              <button
                                type="button"
                                className={`ct-pub-fc-like-btn ${
                                  replyLiked ? 'is-liked' : ''
                                }`}
                                aria-label={
                                  isSCN
                                    ? `点赞 ${replyUser} 的回复`
                                    : isVI
                                    ? `Thích phản hồi của ${replyUser}`
                                    : `Like ${replyUser}'s reply`
                                }
                                aria-pressed={replyLiked}
                                onClick={() => toggleCommentLike(reply.id)}
                              >
                                <span>{replyCount}</span>
                                <Heart
                                  size={16}
                                  strokeWidth={1.7}
                                  fill={replyLiked ? 'currentColor' : 'none'}
                                  aria-hidden="true"
                                />
                              </button>
                            </div>

                            <p className="ct-pub-fc-text">
                              {resolveLocalizedText(reply.text, lang)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
};
