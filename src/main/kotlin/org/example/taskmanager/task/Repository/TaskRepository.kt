package org.example.taskmanager.task.Repository

import org.example.taskmanager.task.TaskEntity
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface TaskRepository: JpaRepository<TaskEntity, Long>{
    fun findAllByUserId(userId : Long) : List<TaskEntity>
}
