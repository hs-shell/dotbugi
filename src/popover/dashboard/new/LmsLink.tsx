import type { ReactNode } from 'react';

import { isLmsUrl, openLmsUrl } from '@/lib/lmsUrl';

interface LmsLinkProps {
  url: string;
  target?: string;
  className?: string;
  children: ReactNode;
}

/** LMS 링크. 스크래핑한 주소라 LMS 출처일 때만 href 를 달고, 여는 것은 openLmsUrl 이 맡는다 */
export default function LmsLink({ url, target = '_blank', className, children }: LmsLinkProps) {
  return (
    <a
      href={isLmsUrl(url) ? url : undefined}
      target={target}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        openLmsUrl(url, target);
      }}
    >
      {children}
    </a>
  );
}
