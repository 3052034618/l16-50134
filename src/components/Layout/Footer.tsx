import { GraduationCap, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-serif font-bold text-white">智学</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              致力于为每一位学习者提供优质的在线教育资源，让知识触手可及。
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Mail className="w-4 h-4" />
              <span>support@zhixue.com</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Phone className="w-4 h-4" />
              <span>400-888-8888</span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">学习中心</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">全部课程</Link></li>
              <li><a href="#" className="hover:text-white transition-colors">学习路径</a></li>
              <li><a href="#" className="hover:text-white transition-colors">实战项目</a></li>
              <li><a href="#" className="hover:text-white transition-colors">职业规划</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">关于我们</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">公司介绍</a></li>
              <li><a href="#" className="hover:text-white transition-colors">讲师入驻</a></li>
              <li><a href="#" className="hover:text-white transition-colors">企业培训</a></li>
              <li><a href="#" className="hover:text-white transition-colors">联系我们</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">帮助支持</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">帮助中心</a></li>
              <li><a href="#" className="hover:text-white transition-colors">常见问题</a></li>
              <li><a href="#" className="hover:text-white transition-colors">意见反馈</a></li>
              <li><a href="#" className="hover:text-white transition-colors">隐私政策</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © 2024 智学在线教育平台. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <MapPin className="w-4 h-4" />
            <span>北京市海淀区中关村科技园</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
