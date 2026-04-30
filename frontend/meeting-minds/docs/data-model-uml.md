# Meeting Minds Data Model UML

```mermaid
classDiagram
    class Organization {
        +ObjectId orgId <<PK>>
        +String organizationName
        +ObjectId adminId <<FK>>
        +Date createdAt
        +Date updatedAt
    }

    class User {
        +ObjectId userId <<PK>>
        +ObjectId orgId <<FK>>
        +String name
        +String email
        +String password
        +ENUM role [Admin, Employee]
        +Boolean isActive
        +Date createdAt
        +Date updatedAt
    }

    class Meeting {
        +ObjectId meetingId <<PK>>
        +ObjectId orgId <<FK>>
        +ObjectId createdBy <<FK>>
        +String meetingText
        +Array fileIds
        +Date createdAt
        +Date updatedAt
    }

    class File {
        +ObjectId fileId <<PK>>
        +ObjectId meetingId <<FK>>
        +String fileName
        +String filePath
        +String fileType
        +ObjectId uploadedBy <<FK>>
        +Date createdAt
        +Date updatedAt
    }

    class Task {
        +ObjectId _id <<PK>>
        +ObjectId orgId <<FK>>
        +ObjectId meetingId <<FK>>
        +String title
        +String description
        +ObjectId assignedTo <<FK>>
        +ENUM priority [Low, Medium, High]
        +ENUM status [Pending, Completed, Overdue]
        +Date deadline
        +Date assignedDate
        +Date completedDate
        +Number duration
        +Date createdAt
        +Date updatedAt
    }

    class EmailLog {
        +ObjectId emailId <<PK>>
        +ObjectId toUserId <<FK>>
        +String toEmail
        +String subject
        +String body
        +ObjectId relatedTaskId <<FK>>
        +ENUM type [Assignment, Reminder, Overdue]
        +ENUM status [Pending, Sent, Failed]
        +Date sentAt
        +String errorMessage
        +Date createdAt
        +Date updatedAt
    }

    Organization "1" --> "many" User : contains
    Organization "1" --> "many" Meeting : owns
    Organization "1" --> "many" Task : tracks
    User "1" --> "many" Meeting : creates
    User "1" --> "many" File : uploads
    User "1" --> "many" Task : assigned
    User "1" --> "many" EmailLog : receives
    Meeting "1" --> "many" File : attaches
    Meeting "1" --> "many" Task : generates
    Task "1" --> "many" EmailLog : triggers
```
