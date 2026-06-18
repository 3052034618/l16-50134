import { create } from 'zustand';
import type { Course, Chapter, Category } from '@/types';
import { courses, chapters as allChapters, categories, getCourseById, getChaptersByCourseId } from '@/data/courses';

interface CourseState {
  courses: Course[];
  categories: Category[];
  selectedCategory: string;
  searchQuery: string;
  currentCourse: Course | null;
  currentChapters: Chapter[];
  setSelectedCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setCurrentCourse: (courseId: string) => void;
  getFilteredCourses: () => Course[];
}

export const useCourseStore = create<CourseState>((set, get) => ({
  courses,
  categories,
  selectedCategory: 'all',
  searchQuery: '',
  currentCourse: null,
  currentChapters: [],

  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setCurrentCourse: (courseId) => {
    const course = getCourseById(courseId);
    const courseChapters = getChaptersByCourseId(courseId);
    if (course) {
      set({
        currentCourse: { ...course, chapters: courseChapters },
        currentChapters: courseChapters,
      });
    }
  },

  getFilteredCourses: () => {
    const { courses, selectedCategory, searchQuery } = get();
    let filtered = [...courses];

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(c => c.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.teacherName.toLowerCase().includes(query)
      );
    }

    return filtered;
  },
}));
