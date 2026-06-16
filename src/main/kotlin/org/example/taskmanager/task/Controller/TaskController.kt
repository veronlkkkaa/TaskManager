package org.example.taskmanager.task.Controller
import org.example.taskmanager.Repository.UserRepository
import org.example.taskmanager.task.Repository.TaskRepository
import org.example.taskmanager.task.TaskEntity
import org.example.taskmanager.task.TaskStatus
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException
import java.time.OffsetDateTime

@RestController
@RequestMapping("/tasks")
class TaskController (
    private val taskRepository: TaskRepository,
    private val userRepository: UserRepository
) {

    data class TaskRequest (
        val title: String,
        val description: String? = null,
        val userId: Long
    )

    data class TaskUpdateRequest (
        val title: String? = null,
        val description: String? = null,
        val status: TaskStatus? = null
    )

    data class TaskResponse (
        val id: Long?,
        val title: String,
        val description: String?,
        val status: TaskStatus,
        val createdAt: OffsetDateTime
    )

    private fun TaskEntity.toResponse() = TaskResponse(
        id = id,
        title = title,
        description = description,
        status = status,
        createdAt = createdAt
    )

    @PostMapping()
    fun create(@RequestBody request: TaskRequest) : TaskResponse{
        val user = userRepository.findById(request.userId).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }
        val saved = taskRepository.save(
            TaskEntity(
                title = request.title,
                description = request.description,
                user = user
            )
        )
        return saved.toResponse()
    }

    @GetMapping
    fun readAll(@RequestParam(required = false) userId: Long?) :List<TaskResponse> {
        val list = if (userId == null) taskRepository.findAll()
        else taskRepository.findAllByUserId(userId)
        return list.map { it.toResponse() }
    }

    @GetMapping("{id}")
    fun readOne(@PathVariable id: Long) : TaskResponse{
        val task = taskRepository.findById(id).orElseThrow{
            throw IllegalArgumentException("Task with ID $id not found")
        }
        return task.toResponse()
    }

    @DeleteMapping("{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: Long) {
        if (!taskRepository.existsById(id)){
            throw ResponseStatusException(HttpStatus.NOT_FOUND,"Task with ID $id not found")
        }
        taskRepository.deleteById(id)
    }

    @PatchMapping("/{id}")
    fun update(@PathVariable id: Long, @RequestBody request: TaskUpdateRequest) : TaskResponse{
        val task = taskRepository.findById(id).orElseThrow{
            throw IllegalArgumentException("Task with ID $id not found")
        }
        request.title?.let { task.title = it }
        request.description?.let { task.description = it }
        request.status?.let { task.status = it }
        val saved = taskRepository.save(task)
        return saved.toResponse()
    }
}