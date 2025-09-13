// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {SimpleStorage} from "./SimpleStorage.sol";
import {Test} from "forge-std/Test.sol";

contract SimpleStorageTest is Test {
    SimpleStorage simpleStorage;

    function setUp() public {
        simpleStorage = new SimpleStorage();
    }

    function test_InitialValue() public view {
        require(simpleStorage.retrieve() == 0, "Initial value should be 0");
    }

    function test_StoreAndRetrieve() public {
        simpleStorage.store(42);
        require(simpleStorage.retrieve() == 42, "Stored value should be 42");
    }

    function test_AddPerson() public {
        simpleStorage.addPerson("Alice", 7);
        (uint256 favNum, string memory name) = simpleStorage.listOfPeople(0);
        require(favNum == 7, "Favorite number should be 7");
        require(
            keccak256(bytes(name)) == keccak256(bytes("Alice")),
            "Name should be Alice"
        );
        require(
            simpleStorage.nameToFavoriteNumber("Alice") == 7,
            "Mapping should return favorite number 7 for Alice"
        );
    }

    function testFuzz_Store(uint256 x) public {
        simpleStorage.store(x);
        require(
            simpleStorage.retrieve() == x,
            "Stored value should match the input"
        );
    }

    function testFuzz_AddPerson(string memory name, uint256 favNum) public {
        // Skip empty names as they might cause issues
        vm.assume(bytes(name).length > 0);

        uint256 initialLength = simpleStorage.getPeopleCount();
        simpleStorage.addPerson(name, favNum);

        // Check the person was added to the array
        require(
            simpleStorage.getPeopleCount() == initialLength + 1,
            "Array length should increase by 1"
        );

        // Check the person data in the array
        (uint256 storedFavNum, string memory storedName) = simpleStorage
            .listOfPeople(initialLength);
        require(storedFavNum == favNum, "Favorite number should match");
        require(
            keccak256(bytes(storedName)) == keccak256(bytes(name)),
            "Name should match"
        );

        // Check the mapping
        require(
            simpleStorage.nameToFavoriteNumber(name) == favNum,
            "Mapping should return correct favorite number"
        );
    }

    function test_AddMultiplePeople() public {
        simpleStorage.addPerson("Alice", 7);
        simpleStorage.addPerson("Bob", 42);
        simpleStorage.addPerson("Charlie", 99);

        require(simpleStorage.getPeopleCount() == 3, "Should have 3 people");

        // Check Alice
        (uint256 favNum1, string memory name1) = simpleStorage.listOfPeople(0);
        require(
            favNum1 == 7 && keccak256(bytes(name1)) == keccak256(bytes("Alice"))
        );
        require(simpleStorage.nameToFavoriteNumber("Alice") == 7);

        // Check Bob
        (uint256 favNum2, string memory name2) = simpleStorage.listOfPeople(1);
        require(
            favNum2 == 42 && keccak256(bytes(name2)) == keccak256(bytes("Bob"))
        );
        require(simpleStorage.nameToFavoriteNumber("Bob") == 42);

        // Check Charlie
        (uint256 favNum3, string memory name3) = simpleStorage.listOfPeople(2);
        require(
            favNum3 == 99 &&
                keccak256(bytes(name3)) == keccak256(bytes("Charlie"))
        );
        require(simpleStorage.nameToFavoriteNumber("Charlie") == 99);
    }

    function test_AddPersonWithEmptyName() public {
        simpleStorage.addPerson("", 42);

        (uint256 favNum, string memory name) = simpleStorage.listOfPeople(0);
        require(favNum == 42, "Favorite number should be stored correctly");
        require(
            keccak256(bytes(name)) == keccak256(bytes("")),
            "Empty name should be stored"
        );
        require(
            simpleStorage.nameToFavoriteNumber("") == 42,
            "Mapping should work with empty string"
        );
    }

    function test_OverwritePersonMapping() public {
        // Add person first time
        simpleStorage.addPerson("Alice", 7);
        require(simpleStorage.nameToFavoriteNumber("Alice") == 7);

        // Add same person with different favorite number
        simpleStorage.addPerson("Alice", 100);

        // Mapping should be overwritten
        require(
            simpleStorage.nameToFavoriteNumber("Alice") == 100,
            "Mapping should be overwritten to 100"
        );

        // Array should have both entries
        require(
            simpleStorage.getPeopleCount() == 2,
            "Array should have 2 entries"
        );

        // Check first entry
        (uint256 favNum1, string memory name1) = simpleStorage.listOfPeople(0);
        require(
            favNum1 == 7 && keccak256(bytes(name1)) == keccak256(bytes("Alice"))
        );

        // Check second entry
        (uint256 favNum2, string memory name2) = simpleStorage.listOfPeople(1);
        require(
            favNum2 == 100 &&
                keccak256(bytes(name2)) == keccak256(bytes("Alice"))
        );
    }

    function test_StoreZero() public {
        simpleStorage.store(42); // Set to non-zero first
        simpleStorage.store(0); // Then set to zero
        require(simpleStorage.retrieve() == 0, "Should be able to store zero");
    }

    function test_StoreMaxUint256() public {
        uint256 maxValue = type(uint256).max;
        simpleStorage.store(maxValue);
        require(
            simpleStorage.retrieve() == maxValue,
            "Should be able to store max uint256 value"
        );
    }

    function test_AddPersonWithMaxUint256() public {
        uint256 maxValue = type(uint256).max;
        simpleStorage.addPerson("MaxUser", maxValue);

        (uint256 favNum, string memory name) = simpleStorage.listOfPeople(0);
        require(favNum == maxValue, "Should handle max uint256 value");
        require(
            keccak256(bytes(name)) == keccak256(bytes("MaxUser")),
            "Name should be stored correctly"
        );
        require(
            simpleStorage.nameToFavoriteNumber("MaxUser") == maxValue,
            "Mapping should store max value correctly"
        );
    }

    function test_NonExistentMapping() public view {
        // Test accessing mapping with non-existent key
        uint256 result = simpleStorage.nameToFavoriteNumber("NonExistent");
        require(result == 0, "Non-existent mapping should return 0");
    }
}
