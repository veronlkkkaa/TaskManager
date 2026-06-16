package org.example.taskmanager.user

import jakarta.persistence.*
import org.example.taskmanager.task.TaskEntity
import java.time.OffsetDateTime

@Entity
@Table(name = "users")
class UserEntity(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @Column(nullable = false, unique = true)
    var username: String,

    @Column(nullable = false)
    var password: String,

    @Column(name = "created_at", nullable = false)
    var createdAt: OffsetDateTime = OffsetDateTime.now(),

    @OneToMany(mappedBy = "user", fetch = FetchType.LAZY)
    var tasks: MutableList<TaskEntity> = mutableListOf()
)
