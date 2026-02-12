package org.example.taskmanager.user

import java.time.OffsetDateTime

data class UserResponse (
    val id: Long?,
    val userName: String,
    val createdAt: OffsetDateTime,
)