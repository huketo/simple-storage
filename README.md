# Simple Storage Example

[ethereum-course-2025] 의 실습 프로젝트입니다. [Hardhat] 프레임워크를 사용하여 이전 실습에서 작성한 `SimpleStorage` 스마트 컨트랙트를 배포하고 테스트하는 방법을 보여줍니다.

[ethereum-course-2025]: https://github.com/huketo/ethereum-course-2025
[Hardhat]: https://hardhat.org/

## 레포지토리 클론

```shell
git clone https://github.com/huketo/simple-storage-contract.git
cd simple-storage
```

## 의존성 설치

```shell
npm install
```

## 사용법

### 테스트 실행

테스트 실행 (Solidity 및 `mocha` 테스트 포함):

```shell
npx hardhat test
```

또는 개별적으로 실행:

```shell
npx hardhat test solidity
npx hardhat test mocha
```

### Sepolia 네트워크에 배포

먼저, Sepolia 네트워크에 배포하기 전에 시뮬레이션 네트워크에 배포하여 모든 것이 올바르게 작동하는지 확인할 수 있습니다. _시뮬레이션 네트워크는 `npx hardhat node` 로 실행하는 로컬 노드와 달리 배포 시뮬레이션이나 테스트를 위해 임시로 생성되는 네트워크입니다._

시뮬레이션 네트워크에 배포:

```shell
npx hardhat ignition deploy ignition/modules/Counter.ts
```

Sepolia 네트워크에 배포하려면 트랜잭션을 전송할 자금이 있는 계정이 필요합니다. 제공된 Hardhat 구성에는 사용하고자 하는 계정의 개인 키를 설정하는 데 사용할 수 있는 `SEPOLIA_PRIVATE_KEY`라는 Configuration Variable이 포함되어 있습니다.

`SEPOLIA_PRIVATE_KEY` 변수는 `hardhat-keystore` 플러그인을 사용하거나 환경 변수로 설정할 수 있습니다.

`hardhat-keystore`를 사용하여 `SEPOLIA_PRIVATE_KEY` 구성 변수를 설정하려면:

```shell
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
```

`SEPOLIA_RPC_URL` 환경 변수도 설정해야 합니다. 예를 들어, [Infura](https://infura.io/) 또는 [Alchemy](https://www.alchemy.com/)와 같은 서비스에서 제공하는 Sepolia 네트워크의 RPC URL을 사용할 수 있습니다.

변수를 설정한 후, Sepolia 네트워크로 배포를 실행할 수 있습니다:

```shell
npx hardhat ignition deploy --network sepolia ignition/modules/Counter.ts
```

### 로컬 네트워크에 배포

로컬 네트워크에 배포하려면 먼저 로컬 이더리움 노드를 실행해야 합니다. Hardhat의 내장 노드를 사용할 수 있습니다:
_로컬 네트워크에 배포시 자동으로 지갑이 생성되고 자금이 공급됩니다._

```shell
npx hardhat node
```

그런 다음, 다른 터미널에서 로컬 네트워크에 배포를 실행할 수 있습니다:

```shell
npx hardhat ignition deploy --network local ignition/modules/SimpleStorage.ts
```

## 스크립트 실행

배포된 컨트랙트와 상호작용하는 스크립트를 실행할 수도 있습니다. 예를 들어, `scripts/add-person-local.ts` 스크립트는 로컬 네트워크에 사람을 추가합니다:

```shell
npx hardhat run --network local scripts/add-person-local.ts
```
