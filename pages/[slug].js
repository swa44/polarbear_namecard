import CardPage from "../components/CardPage";
import { cardProps } from "../lib/props";

// 주소 뒤에 이름을 붙여도 열림 (테스트용: xxx.vercel.app/배정훈)
export async function getServerSideProps({ params, res }) {
  return cardProps(params.slug, res);
}

export default CardPage;
