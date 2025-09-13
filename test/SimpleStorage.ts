import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("SimpleStorage", function () {
  it("Should have initial value of 0", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    expect(await simpleStorage.retrieve()).to.equal(0n);
  });

  it("Should store and retrieve a value correctly", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    await simpleStorage.store(42n);
    expect(await simpleStorage.retrieve()).to.equal(42n);
  });

  it("Should store zero value correctly", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    // Set to non-zero first, then set to zero
    await simpleStorage.store(42n);
    await simpleStorage.store(0n);
    expect(await simpleStorage.retrieve()).to.equal(0n);
  });

  it("Should store maximum uint256 value correctly", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    const maxValue = 2n ** 256n - 1n; // Maximum uint256 value
    
    await simpleStorage.store(maxValue);
    expect(await simpleStorage.retrieve()).to.equal(maxValue);
  });

  it("Should add a person correctly", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    await simpleStorage.addPerson("Alice", 7n);
    
    // Check array entry
    const person = await simpleStorage.listOfPeople(0);
    expect(person.favoriteNumber).to.equal(7n);
    expect(person.name).to.equal("Alice");
    
    // Check mapping
    expect(await simpleStorage.nameToFavoriteNumber("Alice")).to.equal(7n);
    
    // Check people count
    expect(await simpleStorage.getPeopleCount()).to.equal(1n);
  });

  it("Should add multiple people correctly", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    await simpleStorage.addPerson("Alice", 7n);
    await simpleStorage.addPerson("Bob", 42n);
    await simpleStorage.addPerson("Charlie", 99n);
    
    expect(await simpleStorage.getPeopleCount()).to.equal(3n);
    
    // Check Alice
    const alice = await simpleStorage.listOfPeople(0);
    expect(alice.favoriteNumber).to.equal(7n);
    expect(alice.name).to.equal("Alice");
    expect(await simpleStorage.nameToFavoriteNumber("Alice")).to.equal(7n);
    
    // Check Bob
    const bob = await simpleStorage.listOfPeople(1);
    expect(bob.favoriteNumber).to.equal(42n);
    expect(bob.name).to.equal("Bob");
    expect(await simpleStorage.nameToFavoriteNumber("Bob")).to.equal(42n);
    
    // Check Charlie
    const charlie = await simpleStorage.listOfPeople(2);
    expect(charlie.favoriteNumber).to.equal(99n);
    expect(charlie.name).to.equal("Charlie");
    expect(await simpleStorage.nameToFavoriteNumber("Charlie")).to.equal(99n);
  });

  it("Should handle empty name correctly", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    await simpleStorage.addPerson("", 42n);
    
    const person = await simpleStorage.listOfPeople(0);
    expect(person.favoriteNumber).to.equal(42n);
    expect(person.name).to.equal("");
    expect(await simpleStorage.nameToFavoriteNumber("")).to.equal(42n);
  });

  it("Should overwrite mapping when adding person with same name", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    // Add Alice first time
    await simpleStorage.addPerson("Alice", 7n);
    expect(await simpleStorage.nameToFavoriteNumber("Alice")).to.equal(7n);
    
    // Add Alice second time with different favorite number
    await simpleStorage.addPerson("Alice", 100n);
    
    // Mapping should be overwritten
    expect(await simpleStorage.nameToFavoriteNumber("Alice")).to.equal(100n);
    
    // Array should have both entries
    expect(await simpleStorage.getPeopleCount()).to.equal(2n);
    
    const firstAlice = await simpleStorage.listOfPeople(0);
    expect(firstAlice.favoriteNumber).to.equal(7n);
    expect(firstAlice.name).to.equal("Alice");
    
    const secondAlice = await simpleStorage.listOfPeople(1);
    expect(secondAlice.favoriteNumber).to.equal(100n);
    expect(secondAlice.name).to.equal("Alice");
  });

  it("Should return 0 for non-existent mapping", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    expect(await simpleStorage.nameToFavoriteNumber("NonExistent")).to.equal(0n);
  });

  it("Should handle maximum uint256 favorite number", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    const maxValue = 2n ** 256n - 1n; // Maximum uint256 value
    
    await simpleStorage.addPerson("MaxUser", maxValue);
    
    const person = await simpleStorage.listOfPeople(0);
    expect(person.favoriteNumber).to.equal(maxValue);
    expect(person.name).to.equal("MaxUser");
    expect(await simpleStorage.nameToFavoriteNumber("MaxUser")).to.equal(maxValue);
  });

  it("Should maintain state consistency across multiple operations", async function () {
    const simpleStorage = await ethers.deployContract("SimpleStorage");
    
    // Store a favorite number
    await simpleStorage.store(777n);
    expect(await simpleStorage.retrieve()).to.equal(777n);
    
    // Add some people
    await simpleStorage.addPerson("User1", 1n);
    await simpleStorage.addPerson("User2", 2n);
    
    // Check that storing favorite number doesn't affect people
    expect(await simpleStorage.getPeopleCount()).to.equal(2n);
    expect(await simpleStorage.nameToFavoriteNumber("User1")).to.equal(1n);
    expect(await simpleStorage.nameToFavoriteNumber("User2")).to.equal(2n);
    
    // Check that adding people doesn't affect stored favorite number
    expect(await simpleStorage.retrieve()).to.equal(777n);
    
    // Change stored favorite number
    await simpleStorage.store(888n);
    expect(await simpleStorage.retrieve()).to.equal(888n);
    
    // People data should remain unchanged
    expect(await simpleStorage.getPeopleCount()).to.equal(2n);
    expect(await simpleStorage.nameToFavoriteNumber("User1")).to.equal(1n);
    expect(await simpleStorage.nameToFavoriteNumber("User2")).to.equal(2n);
  });

  describe("Edge Cases", function () {
    it("Should handle very long names", async function () {
      const simpleStorage = await ethers.deployContract("SimpleStorage");
      const longName = "A".repeat(1000); // Very long name
      
      await simpleStorage.addPerson(longName, 123n);
      
      const person = await simpleStorage.listOfPeople(0);
      expect(person.favoriteNumber).to.equal(123n);
      expect(person.name).to.equal(longName);
      expect(await simpleStorage.nameToFavoriteNumber(longName)).to.equal(123n);
    });

    it("Should handle special characters in names", async function () {
      const simpleStorage = await ethers.deployContract("SimpleStorage");
      const specialName = "Alice@#$%^&*()_+-=[]{}|;':\",./<>?`~";
      
      await simpleStorage.addPerson(specialName, 456n);
      
      const person = await simpleStorage.listOfPeople(0);
      expect(person.favoriteNumber).to.equal(456n);
      expect(person.name).to.equal(specialName);
      expect(await simpleStorage.nameToFavoriteNumber(specialName)).to.equal(456n);
    });

    it("Should handle unicode characters in names", async function () {
      const simpleStorage = await ethers.deployContract("SimpleStorage");
      const unicodeName = "Alice김철수🎉";
      
      await simpleStorage.addPerson(unicodeName, 789n);
      
      const person = await simpleStorage.listOfPeople(0);
      expect(person.favoriteNumber).to.equal(789n);
      expect(person.name).to.equal(unicodeName);
      expect(await simpleStorage.nameToFavoriteNumber(unicodeName)).to.equal(789n);
    });
  });
});
