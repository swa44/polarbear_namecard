import CardPage from "../components/CardPage";
import { cardProps } from "../lib/props";

// 주소 뒤에 이름을 붙여도 열림 (테스트용: xxx.vercel.app/정태영)
// 개발 서버에서는 한글 경로가 Fast Refresh 전체 새로고침을 무한 반복시켜서 /?u=이름 으로 넘김
export async function getServerSideProps({ params, res }) {
  if (process.env.NODE_ENV === "development") {
    return {
      redirect: { destination: "/?u=" + encodeURIComponent(params.slug), permanent: false },
    };
  }
  return cardProps(params.slug, res);
}

export default CardPage;
