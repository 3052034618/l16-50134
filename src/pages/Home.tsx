import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, TrendingUp, Clock, Users, BookOpen, Award, Sparkles } from 'lucide-react';
import Layout from '@/components/Layout/Layout';
import CourseCard from '@/components/CourseCard/CourseCard';
import { useCourseStore } from '@/store/courseStore';
import { courses as allCourses } from '@/data/courses';
import { formatNumber } from '@/utils/format';

const HomePage = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const { categories, selectedCategory, setSelectedCategory, setSearchQuery } = useCourseStore();
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    setSearchQuery(searchQuery);
    setLocalSearch(searchQuery);
  }, [searchQuery, setSearchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      window.location.href = `/?search=${encodeURIComponent(localSearch)}`;
    } else {
      window.location.href = '/';
    }
  };

  const getFilteredCourses = () => {
    let filtered = [...allCourses];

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
  };

  const filteredCourses = getFilteredCourses();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 bg-primary-400 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary-400 rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto px-4 py-20 md:py-28 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full backdrop-blur-sm mb-6">
              <Sparkles className="w-4 h-4 text-accent-400" />
              <span className="text-sm">全新升级的学习体验</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 leading-tight">
              开启你的
              <span className="bg-gradient-to-r from-accent-400 to-secondary-300 bg-clip-text text-transparent">
                学习之旅
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed">
              精选优质课程，由行业专家精心打造。随时随地学习，掌握前沿技能，
              成就更好的自己。
            </p>

            <form onSubmit={handleSearch} className="relative max-w-xl mx-auto mb-12">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="搜索你想学的课程..."
                className="w-full px-6 py-4 pl-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:border-transparent text-lg transition-all"
              />
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-300" />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2.5 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-medium rounded-xl hover:from-accent-600 hover:to-accent-700 transition-all"
              >
                搜索
              </button>
            </form>

            <div className="flex flex-wrap justify-center gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-accent-400">128+</div>
                <div className="text-sm text-gray-300 mt-1">精品课程</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent-400">50+</div>
                <div className="text-sm text-gray-300 mt-1">专业讲师</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent-400">10万+</div>
                <div className="text-sm text-gray-300 mt-1">学员信赖</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent-400">98%</div>
                <div className="text-sm text-gray-300 mt-1">好评率</div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-50 to-transparent" />
      </section>

      {/* Features Section */}
      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: BookOpen, title: '系统课程', desc: '从入门到精通，循序渐进' },
              { icon: Users, title: '名师授课', desc: '行业专家，实战经验丰富' },
              { icon: Clock, title: '随时学习', desc: '不限时间，不限设备' },
              { icon: Award, title: '结业证书', desc: '完成学习，获得认证' },
            ].map((item, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl flex items-center justify-center mb-4">
                  <item.icon className="w-7 h-7 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 mb-2">
                精选课程
              </h2>
              <p className="text-gray-500">发现适合你的优质课程</p>
            </div>
            <div className="flex items-center gap-2 text-primary-600">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm font-medium">实时更新</span>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === category.id
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                {category.name}
                {selectedCategory !== 'all' && (
                  <span className="ml-1.5 text-xs opacity-75">({category.count})</span>
                )}
              </button>
            ))}
          </div>

          {/* Course Grid */}
          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-gray-300" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">未找到相关课程</h3>
              <p className="text-gray-500 mb-4">试试其他关键词或分类</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setLocalSearch('');
                  window.location.href = '/';
                }}
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                查看全部课程 →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-800 to-secondary-800 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            准备好开始学习了吗？
          </h2>
          <p className="text-lg text-gray-200 mb-8 max-w-2xl mx-auto">
            加入超过10万名学员的学习社区，开启你的成长之路。
            新用户注册即可获得7天免费试学权限。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="px-8 py-4 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-semibold rounded-xl hover:from-accent-600 hover:to-accent-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              免费注册
            </Link>
            <Link
              to="/"
              className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl border border-white/30 hover:bg-white/20 transition-all"
            >
              浏览课程
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default HomePage;
