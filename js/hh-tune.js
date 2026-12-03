// 향해 — 엔진의 개발용 슬라이더 패널을 작게 다시 정리해 그립니다 (work/hyanghae.html · Design → Build).
// 묶음 이름과 순서는 그 패널(35묶음 · 346개 항목) 그대로이고, 각 줄의 숫자는 완성 화면에 들어간 값을
// 그 슬라이더 범위 안의 자리(0~100)로 바꾼 것입니다. 선은 범위, 점은 그 값의 자리로 그립니다.
(() => {
  const fig = document.querySelector('[data-tune]');
  if (!fig) return;
  const T = [
    ["파도 · 형태","oceanSwell:17 waveSpeed:56 gerstner:53 ripple:45 crossAmount:71 swell:9 crossSwell:35 ambInterval:21 ambLength:38 ambVary:70 simFps:46"],
    ["파도 · 군 포락선","envAmount:100 envLo:27 envHi:70 envRLo:43 envRHi:90 envBeta:57 envGerst:79 envSpeed:26 envMicro:46"],
    ["수면 · 바탕색","waterTheme:0 waterTone:85 waterShade:36 waterSpec:50"],
    ["수면 · 원경 페이드","waterFade0:31 waterFade1:33 waterFadeSky:100"],
    ["수면 · 잔결","microA:30 microB:26 microWarp:40 microRot:50 microSpread:50 microScale:29"],
    ["연출 · 수면 타이포","titleAmount:100 titleDist:16 titleWidth:45 titleLift:40 titleSoft:15 titleSpacing:7 titleGrad:70 titleGradEnd:83"],
    ["연출 · 존 구도","zoneYaw:67 zonePitch:25 zoneDist:24"],
    ["연출 · 상태머신","phaseAmount:100 phaseSpeed:31"],
    ["무대 · 하늘","stageAmount:100 skyBand:54 skyBroadA:25"],
    ["수면 · 하늘 반사와 톤","skyAmount:60 envIntensity:23 markEnv:0 toneAmount:37 toneNear:30 toneFar:59"],
    ["정반사 · 반짝임","sunRot:27 sunTilt:17 specAmount:80 glitter:45 glitterCell:14 glitterOct2:100 shine:25 glintAmount:50 glintScatter:39 sunLobe:33"],
    ["거품 · 양과 수명","foamDecay:96 foamSteep:41 foamHigh:68 foamLo:12 foamHi:42 foamLive:60 foamCalm:26 foamLiveH0:37 foamLiveH1:49 foamLiveH2:78 foamLiveH3:93 foamWLo:11 foamWHi:91 foamFront:83 foamFrontW:26"],
    ["거품 · 무리","foamClump:0 foamClumpSpan:78 foamClumpQLo:30 foamClumpQHi:68 foamClumpCell:23 foamClumpStretch:36 foamClumpFlow:50 foamCross:0"],
    ["거품 · 무늬","foamCell:82 foamWarp:43 foamRough:50 foamStretch:25 foamFine:33 foamFineAmt:50 foamThin:75 foamThick:42 foamEdge:13 foamBubble:45 foamBlur:24 foamAA:40 foamDrift:50 foamShade:0 foamLace:0 foamLaceThin:28"],
    ["거품 · 흰색과 게이트","foamWhite:56 foamNear:44 foamFar:25 foamCull:1 foamFace:33 foamFaceBias:50 foamFaceAmt:94 foamFaceSoft:100 foamFaceOut:100 lineYield:85 lineYieldSrc:100 lineYieldK:5 foamFaceKeep:100 foamFaceKeepLo:16 foamFaceKeepHi:53 foamKnee:0 lineFoamSrc:0"],
    ["거품 · 파란 띠 밑 · 군집","foamUnder:100 foamStripAt:22 foamStripW:34 foamReach:32 foamTailLo:21 foamTailHi:47 foamUnderA:72 foamPatch:100 foamPatchCell:25 foamPatchLo:37 foamPatchHi:68"],
    ["반짝임 거품","sparkAmount:100 sparkH0:31 sparkH1:52 sparkRise:23 sparkFace:93 sparkFaceW:51 sparkFaceB:58 sparkDrift:67 sparkClump:7 sparkLo:61 sparkHi:56 sparkDens:50 sparkCull:4 sparkCell:39 sparkJitter:7 sparkShine:11"],
    ["마루 · 색 (오로라)","iriAmount:55 crestFace:45 crestBias:50 crest:53 apexAmount:57 apexH0:69 apexH1:71"],
    ["마루 · 선","lineAmount:70 lineWidth:17 lineHalo:53 lineH0:58 lineH1:78 lineFoam:50 lineFoamHi:42 glowAmount:37 glowWidth:44"],
    ["마루 · 이음매","seamAmount:87 seamWidth:28 seamH0:52 seamH1:70"],
    ["배 · 그림자","boatShadow:100 shadowAmount:23 shadowSize:44 shadowSoft:28 shadowKnee:22 shadowOcclude:90 contactAmount:67 contactSize:55 contactLift:32"],
    ["배 · 선체 거품","hullFoam:57 hullSize:45 hullBand:29 hullOuter:34 hullInner:21 hullTiltK:25 hullDrift:33 hullSwell:70 hullPush:53 hullTaper:67 hullLap:45 hullLapW:26 hullHit:40 hullBead:55 hullTail:0 hullTailLo:27 hullLane:22 hullCull:4"],
    ["배 · 물에 비침","boatReflect:43 reflectSlice:100 reflectAim:0 reflectMirror:55 reflectFade:43 reflectBlur:3 reflectFill:22 reflectSharp:17 reflectRipple:10 reflectPush:6 reflectRise:0 reflectSmear:0 reflectTail:0 reflectScatter:7 scatterNear:20 scatterFar:30 scatterRamp:41 scatterCell:21 scatterSlope:29"],
    ["배 · 잠긴 선체","subAmount:63 subRefract:37 subScatter:17 subCell:20 subScatSlope:25 subBreak:27 subEdge:16 subFadeIn:3 subDepthK:2 subDeepFade:18 subDeepBlur:33 subLift:40 subReach:10 boatLift:19 boatRise:35 bowDepth:67"],
    ["물보라 · 항적","sprayAmount:0 sprayHit:3 sprayLaunch:52 spraySpread:18 sprayGrav:25 sprayLife:32 sprayLift:13 sprayFade:38 wakeAmount:37 wakeEdge:23 wakeLo:14 wakeHi:55 trailLife:100 trailEmphasis:100"],
    ["배 · 움직임과 시계","boatModel:100 boatGlbLift:30 boatPaperTone:0 sailWind:22 sailWindRest:10 sailWindFreq:45 sailWindSpeed:38 sailWindGust:40 sailWindDir:100 sailWindCross:55 sailWindTilt:22 sailFlip:100 sailSpec:0 sailTone:100 boatMetal:15 boatRough:74 metalAmount:100 metalMetalness:80 metalRough:28 boatNormal:60 paperAmount:100 paperScale:6 paperShade:67 paperVary:67 clockUnified:100 driftCp:0 boostCp:95 driftSpeed:2 turnRadius:15 turnRate:71 turnFloor:17 buoyancy:50 rightLimit:30 rightLead:40 rightDamp:91 boatFps:46"],
    ["카메라","camYaw:21 camPitch:17 camDist:76"],
    ["향수 지도","markMap:100 mapSize:29 mapCount:100 mapMinGap:38 mapFlipY:0"],
    ["항해 · 미니맵 · 먼 곳 이동","minimapOn:100 travelFog:100 travelLead:30 travelFogIn:28 travelFogOut:29 travelFogBlur:42 travelStandoff:21 travelArrive:23 zoneHold:42"],
    ["향수 고르기","focusOn:100 focusCount:48 focusSinkT:21 focusRiseAt:18 focusRiseT:38 focusCamIn:33 focusCamOut:26 focusCols:43 focusX0:50 focusX1:80 focusDist:25 focusHiY:44 focusLoY:15"],
    ["향수 부표","markTheme:33 markCount:100 markLayout:0 markTile:86 markScale:29 markGlow:35 markLiftN:0 markLiftH:22 markHeight:49 markHeightVary:8 markNear:70 markReflect:0 markReflSpread:12 markReflFall:19 markReflAnchor:100 markReflGlow:25 markReflCore:25"],
    ["물속 · 바닥","floorAmount:0 floorDepth:39 floorScale:28 floorWidth:5 refract:4"],
    ["그리드 · 선","lineOpacity:26 lineContrast:60 gridWave:33 shatterAmount:40 lightAmount:60 reflect:42"],
    ["후처리 · 블룸","bloomAmount:40 bloomThreshold:45 bloomRadius:40"],
    ["계측 · 개발 전용","debugView:0 debugEdge:20 freeFov:43 topSize:10 topTurn:0"]
  ];
  const grid = fig.querySelector('.tune-grid');
  const clip = fig.querySelector('.tune-clip');
  const more = fig.querySelector('.tune-more');
  grid.innerHTML = T.map(([name, list]) => {
    const rows = list.split(' ').map((s) => s.split(':'));
    return `<section class="tg"><header><b>${name}</b><span>${rows.length}</span></header>` +
      rows.map(([k, v]) => `<div class="tr"><span>${k}</span><i style="--v:${v}%"></i></div>`).join('') +
      '</section>';
  }).join('');

  // 접힌 높이 ↔ 전체 높이. 펼친 뒤에는 높이 제한을 풀어 창 폭이 바뀌어도 잘리지 않게 한다
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;   // 움직임을 줄이면 transitionend 가 안 온다
  clip.addEventListener('transitionend', () => { if (fig.classList.contains('open')) clip.style.maxHeight = 'none'; });
  more.addEventListener('click', () => {
    const open = !fig.classList.contains('open');
    if (open) {
      clip.style.maxHeight = still ? 'none' : `${grid.scrollHeight}px`;
    } else {
      clip.style.maxHeight = `${clip.scrollHeight}px`;
      void clip.offsetHeight;
      clip.style.maxHeight = '';
      fig.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    fig.classList.toggle('open', open);
    more.setAttribute('aria-expanded', String(open));
    more.textContent = open ? '접기' : '35묶음 전부 펼치기';
  });
})();
