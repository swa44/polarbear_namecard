import CardPage from "../components/CardPage";
import { slugFromHost } from "../lib/cards";
import { cardProps } from "../lib/props";

// 배정훈.폴라베어.kr 로 들어오면 접속 주소에서 이름을 읽어 명함 표시
export async function getServerSideProps({ req, res }) {
  return cardProps(slugFromHost(req.headers["x-forwarded-host"] || req.headers.host), res);
}

export default CardPage;
