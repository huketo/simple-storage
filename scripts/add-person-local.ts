import { ethers } from "ethers";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

async function main() {
  // 배포 정보 파일 경로 설정
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const deploymentDir = path.join(__dirname, "..", "ignition", "deployments", "chain-31337");
  const addressesFilePath = path.join(deploymentDir, "deployed_addresses.json");
  const artifactFilePath = path.join(deploymentDir, "artifacts", "SimpleStorageModule#SimpleStorage.json");
  
  // 배포 디렉토리 존재 확인
  if (!fs.existsSync(deploymentDir)) {
    console.error(`배포 디렉토리를 찾을 수 없습니다: ${deploymentDir}`);
    console.error("먼저 컨트랙트를 배포해주세요: npx hardhat ignition deploy --network local ignition/modules/SimpleStorage.ts");
    process.exit(1);
  }
  
  // 주소 파일 존재 확인
  if (!fs.existsSync(addressesFilePath)) {
    console.error(`주소 파일을 찾을 수 없습니다: ${addressesFilePath}`);
    process.exit(1);
  }
  
  // 아티팩트 파일 존재 확인
  if (!fs.existsSync(artifactFilePath)) {
    console.error(`아티팩트 파일을 찾을 수 없습니다: ${artifactFilePath}`);
    process.exit(1);
  }
  
  // 배포된 주소 읽기
  const deployedAddresses = JSON.parse(fs.readFileSync(addressesFilePath, "utf8"));
  const contractAddress = deployedAddresses["SimpleStorageModule#SimpleStorage"];
  
  if (!contractAddress) {
    console.error("SimpleStorage 컨트랙트 주소를 찾을 수 없습니다.");
    process.exit(1);
  }
  
  // 컨트랙트 ABI 읽기
  const artifact = JSON.parse(fs.readFileSync(artifactFilePath, "utf8"));
  const contractABI = artifact.abi;
  
  console.log("배포 정보를 성공적으로 로드했습니다:");
  console.log("- 컨트랙트 주소:", contractAddress);
  console.log("- ABI 함수 개수:", contractABI.length);
  
  // 로컬 네트워크에 연결
  const provider = new ethers.JsonRpcProvider("http://localhost:8545");
  const signer = await provider.getSigner();
  
  // 컨트랙트 인스턴스 생성
  const simpleStorage = new ethers.Contract(contractAddress, contractABI, signer);
  
  console.log("\nSimpleStorage 컨트랙트에 연결됨:", contractAddress);
  console.log("사용자 주소:", await signer.getAddress());
  
  // 현재 사람 수 확인
  const initialCount = await simpleStorage.getPeopleCount();
  console.log("초기 사람 수:", initialCount.toString());
  
  // 새로운 사람 추가
  const name = "Alice";
  const favoriteNumber = 42;
  
  console.log(`\n${name}을(를) 추가하는 중... (좋아하는 번호: ${favoriteNumber})`);
  const tx = await simpleStorage.addPerson(name, favoriteNumber);
  await tx.wait();
  
  console.log("트랜잭션 해시:", tx.hash);
  
  // 추가 후 사람 수 확인
  const newCount = await simpleStorage.getPeopleCount();
  console.log("추가 후 사람 수:", newCount.toString());
  
  // 추가된 사람 정보 확인
  const personIndex = newCount - 1n; // 마지막으로 추가된 사람
  const person = await simpleStorage.listOfPeople(personIndex);
  console.log(`\n추가된 사람 정보 (인덱스 ${personIndex}):`);
  console.log("- 이름:", person.name);
  console.log("- 좋아하는 번호:", person.favoriteNumber.toString());
  
  // 매핑을 통해 이름으로 번호 조회
  const favoriteNumberFromMapping = await simpleStorage.nameToFavoriteNumber(name);
  console.log(`\n매핑으로 조회한 ${name}의 좋아하는 번호:`, favoriteNumberFromMapping.toString());
  
  // 추가로 다른 사람도 추가해보기
  const name2 = "Bob";
  const favoriteNumber2 = 77;
  
  console.log(`\n${name2}을(를) 추가하는 중... (좋아하는 번호: ${favoriteNumber2})`);
  const tx2 = await simpleStorage.addPerson(name2, favoriteNumber2);
  await tx2.wait();
  
  // 최종 상태 확인
  const finalCount = await simpleStorage.getPeopleCount();
  console.log("\n=== 최종 상태 ===");
  console.log("총 사람 수:", finalCount.toString());
  
  // 모든 사람 목록 출력
  console.log("\n모든 사람 목록:");
  for (let i = 0; i < finalCount; i++) {
    const person = await simpleStorage.listOfPeople(i);
    console.log(`${i}: ${person.name} - ${person.favoriteNumber}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("오류 발생:", error);
    process.exit(1);
  });