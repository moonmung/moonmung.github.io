# 김재성 포트폴리오 사이트

빌드 과정 없는 정적 사이트입니다. 폴더 전체를 GitHub 저장소에 올리고 Pages를 켜면 됩니다.

- `index.html` — 메인 (Work · Design · About)
- `work/hello-world.html`, `work/hyanghae.html`, `work/yamu.html` — 프로젝트 상세
- `css/style.css`, `js/main.js`
- `assets/` — 웹용으로 줄인 이미지·영상
- `_build/prep_assets.py` — `../포트폴리오_추출`, `../통합_초안/assets`, `../디자인_포트폴리오_초안/assets`에서 에셋을 다시 만드는 스크립트 (`python _build/prep_assets.py <ffmpeg 경로>`)

## 로컬에서 보기

```
python -m http.server 8080
```

## GitHub Pages 배포

1. GitHub에 새 저장소를 만든다 (예: `moonmung.github.io` 이면 루트 주소로 열림)
2. 이 폴더 내용을 push
3. Settings → Pages → Branch: `main` / `/ (root)`
