// 공유 링크(#s=불안,회피)로 들어온 사람에게 친구의 점수를 보여 줍니다.
const m = location.hash.match(/^#s=([1-7](?:\.\d)?),([1-7](?:\.\d)?)$/), box = document.getElementById('shared');
if (m && box) {
  box.innerHTML = '<div class="wrap"><p></p><a href="index.html">나도 테스트 해 보기</a></div>';
  box.querySelector('p').textContent = `공유받은 결과예요. 애착 불안 ${m[1]}점, 애착 회피 ${m[2]}점 (7점 만점)`;
  box.hidden = false;
}
