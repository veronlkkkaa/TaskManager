package org.example.taskmanager.Controller

import org.example.taskmanager.user.UserEntity
import org.example.taskmanager.Repository.UserRepository
import org.example.taskmanager.user.UserResponse
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/users")
class UserController(private val users: UserRepository) {
    data class UserRequest(val username: String, val password: String)


    @PostMapping
    fun create(@RequestBody request: UserRequest) : UserResponse {
        val saved = users.save(
            UserEntity(
                username = request.username,
                password = request.password
            ))
        return UserResponse (
            id = saved.id,
            userName = saved.username,
            createdAt = saved.createdAt
        )

    }
    @GetMapping
    fun readAll() : List<UserResponse> = users.findAll().map {
        UserResponse(
            id = it.id,
            userName = it.username,
            createdAt = it.createdAt
        )
    }



}