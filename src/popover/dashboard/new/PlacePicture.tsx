/** 대시보드(검은 칸)가 LMS 화면의 어디에 열리는지 보여 주는 그림 */
export default function PlacePicture({ side }: { side: boolean }) {
  return (
    <svg width="46" height="44" viewBox="0 0 46 44" className="block">
      <rect x="5.5" y="8.5" width="35" height="27" fill="#fff" stroke="#857c73" />
      <path d="M5.5 13.5h35" stroke="#857c73" />
      <path d="M9 18.5h13M9 22.5h13M9 26.5h9" stroke="#d8d2ca" strokeWidth="1.5" />
      {side ? (
        <rect x="28" y="14" width="12" height="21" fill="#26211c" />
      ) : (
        <g fill="#26211c">
          <rect x="27" y="16" width="11" height="12" rx="2" />
          <rect x="34" y="30" width="4" height="4" rx="1" />
        </g>
      )}
    </svg>
  );
}
