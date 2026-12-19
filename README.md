# 엔지니어 도구

PLC와 자동화 실무에서 자주 사용하는 계산과 변환을 브라우저에서 바로 처리할 수 있는 무료 도구 모음입니다.

## 바로 사용하기

**[엔지니어 도구 열기](https://plcmanjp.github.io/engineer-tool/)**

- 설치와 회원가입 없이 사용할 수 있습니다.
- 입력한 값은 서버로 전송하지 않고 현재 브라우저에서 계산합니다.
- PC, 태블릿과 스마트폰에서 사용할 수 있습니다.
- 다른 PLCManJP 앱과 도구는 [프로젝트 홈페이지](https://plcmanjp.github.io/)에서 볼 수 있습니다.

## 제공 도구

다음 18개 도구를 제공합니다.

| 분류 | 도구 | 주요 기능 |
|---|---|---|
| 수치/기하 | [프로그래머 계산기](programmer-calculator/) | 진법 변환, 비트 연산, BCD 변환 |
| 수치/기하 | [PLC 2워드 해석](plc-two-word/) | 연속된 16비트 워드를 32비트 HEX·DINT·UDINT·REAL로 해석 |
| 수치/기하 | [원둘레 계산기](circumference/) | 지름, 반지름, 원주와 면적 변환 |
| 수치/기하 | [삼각함수 계산기](trigonometry/) | 각도, 변의 길이와 좌표 계산 |
| 수치/기하 | [아날로그 스케일 변환](analog-scale/) | 원시값 변환, 5점 검산표 |
| PLC DB | [SM/SD 주소 검색](special-device/) | 주소와 의미로 특수 디바이스 검색 |
| PLC DB | [서보 이상코드 검색](servo-alarm/) | 이상코드의 의미와 확인사항 검색 |
| PLC DB | [서보 버퍼 주소 계산](servo-buffer/) | 버퍼 주소 계산 및 조건·매뉴얼 출처 복사 |
| PLC DB | [인버터 이상코드 검색](inverter-alarm/) | 기종과 표시 코드로 의미 검색 |
| 서보/모션 | [전자기어비 계산기](gear-ratio/) | 기구 조건에 맞는 전자기어비 계산 |
| 서보/모션 | [UVW 스테이지 계산기](uvw-stage/) | 위치와 회전에 따른 축 이동량 계산 |
| 서보/모션 | [인버터 컨베이어 속도](inverter-conveyor/) | 주파수와 이송속도 양방향 계산 |
| 서보/모션 | [서보 이동시간](servo-move-time/) | 속도와 가감속 조건에 따른 이동시간 계산 |
| 서보/모션 | [설비 사이클타임 계산기](cycle-time/) | 단계별 예상·실측 비교 및 지연 확인 |
| 통신/코드 | [ASCII 코드표와 입력기](ascii/) | 문자와 ASCII 코드 검색 및 변환 |
| 통신/코드 | [통신 코드 계산기](comm-code/) | 체크섬과 CRC-16 계산 및 방식 찾기 |
| 통신/코드 | [시리얼 통신 속도 계산기](serial-time/) | 통신 조건에 따른 이론 전송시간 계산 |
| 통신/코드 | [Modbus RTU 프레임 생성기](modbus-rtu/) | 요청 프레임과 CRC 생성 |

수치/기하, PLC DB, 서보/모션, 통신/코드의 4개 분류 중 수치/기하와 서보/모션은 각각 5페이지, PLC DB와 통신/코드는 각각 4페이지입니다. 앱의 ASCII 코드표와 입력기는 웹 한 페이지에 함께 제공합니다.

## 문제 제보

계산 결과나 화면 동작에 문제가 있다면 [GitHub Issues](https://github.com/plcmanjp/engineer-tool/issues)에 사용한 도구, 입력값과 기대한 결과를 적어 제보해 주세요.

## 저장소 안내

이 저장소는 엔지니어 도구의 공개 소스와 GitHub Pages 배포 파일을 보유합니다.

### 테마 출처

테마 기준은 [PLCManJP 랜딩페이지](https://plcmanjp.github.io/)의 [소스 커밋 7f20b2e52](https://github.com/plcmanjp/plcmanjp.github.io/commit/7f20b2e52)입니다. 베이지 배경과 테라코타 강조색, 라이트/다크 전환 규칙을 웹 허브와 도구에 적용했습니다.

## 계산 라이브러리

십진 계산은 [decimal.js 10.6.0](https://github.com/MikeMcl/decimal.js/tree/v10.6.0)의 로컬 사본을 사용합니다. MIT 라이선스는 assets/vendor/decimal-LICENCE.md에 있습니다. 런타임 CDN 요청은 없습니다.

### 도구 시각화

- 컨베이어: `3D 동작 보기`를 누를 때만 로컬 Three.js를 불러옵니다. WebGL 2 미지원 기기에서는 기존 계산 결과를 그대로 쓸 수 있습니다. 3D는 개념도이며 실제 장비 치수·시간·가감속의 재현이 아닙니다.
- UVW: 이동 계산에 쓰인 상판 위치와 회전을 2D로 표시합니다. 축 화살표는 방향을 보여주며 길이로 이송량을 판독하지 않습니다.
- 서보 이동시간: 그래프를 누르거나 시간 커서를 움직여 기존 이론 프로파일의 위치·속도를 읽습니다.

`assets/vendor/three-conveyor.min.js`는 Three.js 0.183.2(MIT, `assets/vendor/three-LICENSE.txt`)의 컨베이어 사용 모듈만 esbuild 0.25.12로 번들한 파일입니다. 갱신 시 `assets/conveyor-3d.js` 첫 줄의 import 목록을 그대로 `export { … } from 'three';`로 만든 임시 진입점에서 `esbuild --bundle --minify --format=esm --target=es2020 --legal-comments=inline`으로 빌드합니다. 런타임 CDN 요청은 없습니다.
