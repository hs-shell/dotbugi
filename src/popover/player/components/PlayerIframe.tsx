import type { ReactNode, Ref } from 'react';

interface PlayerIframeProps {
  iframeRef: Ref<HTMLIFrameElement>;
  videoSrc: string;
  isPlaying: boolean;
  className: string;
  iframeClassName: string;
  /** 영상 위에 덮는 안내. 디자인마다 다르다 */
  children: ReactNode;
}

/** 두 디자인이 함께 쓴다. 디자인을 바꿔도 iframe 이 다시 로드되지 않게 트리 위치를 고정한다 */
export default function PlayerIframe({
  iframeRef,
  videoSrc,
  isPlaying,
  className,
  iframeClassName,
  children,
}: PlayerIframeProps) {
  return (
    <div className={className}>
      {children}

      {videoSrc && isPlaying && (
        <iframe
          ref={iframeRef}
          src={videoSrc}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-top-navigation-by-user-activation"
          allow="autoplay"
          width="100%"
          height="100%"
          className={iframeClassName}
        />
      )}
    </div>
  );
}
