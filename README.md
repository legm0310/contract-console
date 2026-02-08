# Contract Console

RPC와 ABI만 있으면 스마트 컨트랙트의 읽기/쓰기 메서드를 바로 실행하고, 트랜잭션 상태를 확인할 수 있는 대시보드입니다.

## 기능

- **RPC 관리**: RPC 목록 추가·선택·삭제, 연결 상태 확인
- **지갑(키) 관리**: Private key 목록 추가·선택·삭제, 선택된 지갑 잔액 표시
- **컨트랙트 관리**: 컨트랙트 주소와 ABI 추가·수정·삭제·선택 (로컬 스토리지 저장)
- **읽기/쓰기**: view/pure 함수 호출, 상태 변경 함수 호출 (서명 후 트랜잭션 전송)
- **트랜잭션 조회**: TxHash로 트랜잭션/영수증 조회

ABI는 JSON 배열 또는 Human-Readable 형식(작은따옴표·트레일링 콤마 허용)을 붙여넣을 수 있고, `{ "abi": [...] }` 형태의 아티팩트 파일 내용도 지원합니다.

## 기술 스택

- React 18, TypeScript
- Vite
- Tailwind CSS
- ethers.js v6

## 시작하기

### 요구 사항

- Node.js 18+

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행 (기본: http://localhost:5173)
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

## 프로젝트 구조

```
src/
├── components/     # Sidebar(연결/지갑/컨트랙트 목록), ContractPanel(함수 실행·Tx 조회)
├── hooks/          # useConnection, useContracts, useContractCalls, useRpcTools 등
├── lib/            # contractUtils(ABI 파싱 등), constants
├── App.tsx
├── main.tsx
└── index.css
```

## 주의 사항

- Private key와 RPC 설정은 브라우저 로컬 스토리지에 저장됩니다. 민감한 키는 저장하지 않거나, “키 저장” 옵션을 끄고 사용하세요.
- 이 도구는 개발·테스트 목적에 적합합니다.
