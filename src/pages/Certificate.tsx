import { useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Award,
  Download,
  Share2,
  ArrowLeft,
  CheckCircle,
  GraduationCap,
  FileText,
  X,
  Copy,
  Check,
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import Layout from '@/components/Layout/Layout';
import { getCertificateById } from '@/data/certificates';
import { formatDate } from '@/utils/format';

const CertificatePage = () => {
  const { id } = useParams<{ id: string }>();
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const certificate = id ? getCertificateById(id) : undefined;

  const handleDownloadPDF = async () => {
    if (!certificateRef.current || !certificate) return;

    setIsDownloading(true);
    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = (pdfHeight - imgHeight * ratio) / 2;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`证书-${certificate.certificateNo}.pdf`);
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('证书生成失败，请重试');
    } finally {
      setIsDownloading(false);
    }
  };

  const getShareUrl = () => {
    return `${window.location.origin}/certificate/public/${certificate?.certificateNo}`;
  };

  const handleCopyLink = async () => {
    if (!certificate) return;
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  if (!certificate) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">证书不存在</h2>
          <Link to="/profile" className="text-primary-600 hover:text-primary-700">
            ← 返回个人中心
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-gradient-to-br from-primary-800 to-secondary-800 text-white">
        <div className="container mx-auto px-4 py-8">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回个人中心</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">结业证书</h1>
              <p className="text-white/60">证书编号：{certificate.certificateNo}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Certificate Preview */}
          <div className="mb-6">
            <div
              ref={certificateRef}
              className="bg-white rounded-2xl shadow-2xl overflow-hidden"
              style={{ aspectRatio: '1.414 / 1' }}
            >
              <div className="h-full relative p-8 md:p-12 flex flex-col">
                {/* Decorative Border */}
                <div className="absolute inset-4 md:inset-6 border-4 border-primary-200 rounded-xl pointer-events-none" />
                <div className="absolute inset-6 md:inset-8 border border-primary-100 rounded-lg pointer-events-none" />

                {/* Corner Decorations */}
                <div className="absolute top-6 left-6 w-16 h-16 border-t-4 border-l-4 border-accent-400 rounded-tl-xl" />
                <div className="absolute top-6 right-6 w-16 h-16 border-t-4 border-r-4 border-accent-400 rounded-tr-xl" />
                <div className="absolute bottom-6 left-6 w-16 h-16 border-b-4 border-l-4 border-accent-400 rounded-bl-xl" />
                <div className="absolute bottom-6 right-6 w-16 h-16 border-b-4 border-r-4 border-accent-400 rounded-br-xl" />

                {/* Header */}
                <div className="text-center mb-6 relative z-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <GraduationCap className="w-10 h-10 text-white" />
                  </div>
                  <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 mb-1">
                    结 业 证 书
                  </h1>
                  <p className="text-sm text-gray-500">CERTIFICATE OF COMPLETION</p>
                </div>

                {/* Certificate Number */}
                <div className="text-center mb-6">
                  <span className="text-xs text-gray-400">证书编号</span>
                  <p className="text-sm font-mono text-gray-600">{certificate.certificateNo}</p>
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
                  <p className="text-gray-600 mb-2">兹证明</p>
                  <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-700 mb-4">
                    {certificate.studentName}
                  </h2>
                  <p className="text-gray-600 mb-2">已完成</p>
                  <h3 className="text-xl md:text-2xl font-semibold text-gray-900 mb-4">
                    《{certificate.courseTitle}》
                  </h3>
                  <p className="text-gray-600 mb-2">全部课程学习，成绩合格，特发此证。</p>
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <FileText className="w-5 h-5 text-accent-500" />
                    <span className="text-lg font-bold text-accent-600">
                      综合成绩：{certificate.score} 分
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-end justify-between mt-6 relative z-10">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">颁发机构</p>
                    <p className="font-serif font-semibold text-gray-800">智学在线教育</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 mb-1">颁发日期</p>
                    <p className="font-medium text-gray-800">
                      {formatDate(certificate.issuedAt)}
                    </p>
                  </div>
                </div>

                {/* Seal */}
                <div className="absolute bottom-12 right-12 opacity-20">
                  <div className="w-24 h-24 rounded-full border-4 border-red-500 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-red-500 text-xs font-bold">智学教育</p>
                      <p className="text-red-500 text-xs">认证专用章</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              className="flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-medium rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-5 h-5" />
              {isDownloading ? '生成中...' : '下载PDF证书'}
            </button>
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center justify-center gap-2 px-8 py-3 text-primary-600 font-medium border-2 border-primary-200 rounded-xl hover:bg-primary-50 transition-colors"
            >
              <Share2 className="w-5 h-5" />
              分享证书
            </button>
          </div>

          {/* Certificate Info */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-3">
                <GraduationCap className="w-5 h-5 text-primary-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">课程名称</h3>
              <p className="text-sm text-gray-500">{certificate.courseTitle}</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center mb-3">
                <CheckCircle className="w-5 h-5 text-secondary-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">完成状态</h3>
              <p className="text-sm text-secondary-600 font-medium">已完成全部学习</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center mb-3">
                <Award className="w-5 h-5 text-accent-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">综合成绩</h3>
              <p className="text-sm text-accent-600 font-medium">{certificate.score} 分</p>
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Share2 className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">分享证书</h3>
              <p className="text-gray-500 text-sm">复制链接分享给他人查看证书</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">分享链接</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={getShareUrl()}
                  className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors ${
                    isCopied
                      ? 'bg-green-500 text-white'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-4 h-4" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      复制链接
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="text-center text-xs text-gray-400">
              任何人通过此链接都可以查看该证书的公开信息
            </p>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default CertificatePage;
