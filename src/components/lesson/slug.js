// The address of a topic inside a lesson: the chapter's id and the topic's name. LessonPage gives it to the topic; a link can work it out too.
export const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48)
export const topicId = (chapter, title) => `${chapter}-${slug(title)}`
