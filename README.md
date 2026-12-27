# 사이의 거리

무료 [애착유형 테스트](https://harusal2.github.io/attachment-test/) 사이트입니다. 외부 패키지 없이 Node 22만 있으면 됩니다.

```
npm run dev     고치면서 보기 (http://localhost:4173)
npm test        빌드하고 검사하기
npm run images  공유 이미지 다시 만들기 (색이나 제목을 바꿨을 때)
```

`main`에 올리면 검사를 거쳐 자동으로 배포됩니다. 검사가 실패하면 배포되지 않고 지금 사이트가 그대로 남습니다.

전체 구조와 채점 이유는 [설계도](docs/DESIGN.md)에 그림으로 정리했습니다.

## 무엇을 고칠 때 어디를 여나

| 고칠 것 | 파일 |
| --- | --- |
| 문항, 장면 설명, 문항별 조언 | `content/questions.json` |
| 여섯 갈래의 이름과 풀이 | `content/facets.json` |
| 두 점수의 풀이, 대상별 안내 | `content/levels.json` |
| 유형별 흐름, 강점, 4주 연습, 건네는 말 | `content/types.json` |
| 논문과 쉬운 설명 | `content/references.json` |
| 떠올릴 대상(연인, 친구 등) | `content/targets.json` |
| 첫 화면 글, 자주 묻는 질문 | `content/home.mjs` |
| 글 페이지 | `content/pages/*.html` |
| 색, 글꼴, 글자 크기 | `theme.json` |
| 크기, 간격, 배치 | `src/css/` (역할별로 나뉘어 있고 번호 순서대로 합쳐집니다) |
| 유형 기준점, 경계 폭 | `src/js/score.js` |
| 주소, 이름, 검색엔진 확인 코드 | `site.config.json` |

## 글 추가하기

`content/pages/`에 파일을 하나 만들면 메뉴, 사이트맵, 목차가 자동으로 만들어집니다. 파일 이름이 곧 주소이니 공개한 뒤에는 바꾸지 마세요.

```html
<!--
{
  "order": 65,
  "updated": "2027-01-10",
  "title": "검색 결과에 보일 제목 (45자까지)",
  "desc": "검색 결과에 보일 설명 (50~120자)",
  "h1": "페이지 제목",
  "nav": "메뉴 이름",
  "lead": "제목 아래 한 문장",
  "at": [3, 3]
}
-->
<h2>소제목</h2>
<p>연구를 인용한 문장.[[fraley2015]]</p>
```

- `order`는 메뉴 순서, `at`은 실 그림의 [불안, 회피] 값입니다. 메뉴에서 빼려면 `"menu": false`를 넣습니다.
- `[[논문id]]`는 번호와 참고 목록으로 바뀝니다. 유형 글(`"type": "anxious"`)에서는 `{{eyes}}`, `{{loop}}`, `{{plan}}`, `{{letter}}`로 `types.json`의 내용을 넣을 수 있습니다.
- 글을 실제로 고쳤을 때만 `updated`를 바꿉니다. 검색엔진에 보내는 수정일입니다.

## 지켜야 할 것

- **독립된 사이트입니다.** 같은 도메인의 다른 사이트로 링크하거나 파일을 가져오지 않습니다. 저장은 `store.js`로만 하고 이름 앞에 `attachment-test:`를 붙입니다. 어기면 `npm test`가 막습니다.
- **문항은 새로 쓴 것입니다.** ECR-R 원문은 상업적 사용에 저자의 허락이 필요하니 옮겨 오지 마세요.
- **표준화된 검사가 아닙니다.** 백분위, 진단, 전문가 제작 같은 표현을 넣지 않습니다.
- 문항 `id`를 바꾸면 하던 테스트를 이어 할 수 없고 지난 결과도 다시 볼 수 없으니, 글만 고칠 땐 `id`를 그대로 둡니다.

## 검색 등록

1. Google Search Console에 `https://harusal2.github.io/attachment-test/`를 **URL 접두어**로 추가합니다.
2. HTML 태그 방식의 `content` 값을 `site.config.json`의 `googleVerification`에 넣고 올린 뒤 확인을 누릅니다.
3. Sitemaps에 `sitemap.xml`을 제출하고, URL 검사에서 첫 화면 색인을 요청합니다.
4. 네이버 서치어드바이저도 같은 방법으로 `naverVerification`에 넣습니다.
