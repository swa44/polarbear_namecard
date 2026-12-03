import CardPage from "../components/CardPage";
import { slugFromHost } from "../lib/cards";
import { cardProps } from "../lib/props";

// 배정훈.폴라베어.kr 로 들어오면 접속 주소에서 이름을 읽어 명함 표시
// 로컬 확인용: localhost:3000/?u=정태영 (개발 서버에서 /정태영 경로는 새로고침이 반복될 수 있음)
export async function getServerSideProps({ req, res, query }) {
  const slug = slugFromHost(req.headers["x-forwarded-host"] || req.headers.host) || query.u;
  return cardProps(slug, res);
}

export default CardPage;
