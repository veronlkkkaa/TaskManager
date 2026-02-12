package org.example.taskmanager.Service

import org.example.taskmanager.user.UserEntity
import org.example.taskmanager.Repository.UserRepository
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.server.ResponseStatusException

@Service
class UserService (
    private val UserRepository: UserRepository,
    private val userRepository: UserRepository
){
    fun createUser(username: String, password: String): UserEntity {
        if (userRepository.existsByUsername(username)) {
            throw IllegalArgumentException("User already exists")
        }

        val user = UserEntity(
            username = username,
            password = password,
        )
        return userRepository.save(user)
    }

    fun findByUsername(username: String): UserEntity{
        return userRepository.findByUsername(username)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
    }
}