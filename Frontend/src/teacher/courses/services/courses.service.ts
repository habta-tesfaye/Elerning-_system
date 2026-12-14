import api from "../../../services/api";

export const updateTeacherCourse = async (
    courseId: number,
    courseData: {
        title: string;
        code: string;
        category: string;
        description: string;
        credits: number;
    }
) => {
    const response = await api.put(
        `/teacher/courses/${courseId}`,
        {
            course_title: courseData.title,
            course_code: courseData.code,
            category: courseData.category,
            description: courseData.description,
            credit_hours: courseData.credits
        }
    );

    return response.data;
};
export const getTeacherCourseById = async (courseId: number) => {
    const response = await api.get(
        `/teacher/courses/${courseId}`
    );

    const course = response.data.data;

    return {
        title: course.title ?? course.course_title,
        code: course.code ?? course.course_code,
        category: course.category ?? "",
        description: course.description ?? "",
        credits: course.credits ?? course.credit_hours ?? 3
    };
};