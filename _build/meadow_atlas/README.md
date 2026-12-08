# GitHub 초원 아틀라스 표

`demo/meadow/atlas-fast.js`가 초원 아틀라스를 끊김 없이 굽는 데 쓰는 표(`demo/meadow/atlas-boxes.js`)를 만드는 곳입니다.

- 도형 id마다 엔진과 같은 방식(`<use>` + `getBBox`)으로 잰 상자. 그래서 페이지가 215KB짜리 숨김 defs를 문서에 넣고 잴 필요가 없습니다.
- defs를 최상위 요소 구간으로 나눈 위치와 참조 관계. 아틀라스 SVG를 여러 장으로 나눌 때 장마다 필요한 defs만 넣는 데 씁니다.
  같은 id가 두 번 있으면(`gd1`) 문서에서 먼저 나온 것을 가리킵니다(브라우저도 먼저 나온 것을 씁니다).
- `FIELD_DEFS`의 길이와 해시. 엔진 번들(`demo/meadow/meadow-engine.js`)이 바뀌어 맞지 않으면 `atlas-fast.js`는 아무것도 바꾸지 않고 원래 방식으로 돌아갑니다.

hello, world 데모의 프로필 초원(`demo/hello-world/meadow-atlas-fast.js`)도 이 표와 `atlas-fast.js`의 `atlasKit`을 같이 씁니다.
데모 번들의 FIELD_DEFS가 지금은 같은 문자열이라서 맞습니다. 둘 중 하나만 바뀌어 맞지 않게 되면 그쪽은 원래 방식으로 돌아갑니다(깨지지는 않고 느려질 뿐).

## 다시 만들기

`meadow-engine.js`를 새로 묶어 넣었을 때만 필요합니다. 로컬 서버(포트 8080, `portfolio-site` 루트)를 켜고:

```
node _build/meadow_atlas/boxes.mjs
```

크롬(`C:/Program Files/Google/Chrome/Application/chrome.exe`)이 필요합니다.
