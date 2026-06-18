import type { Certificate } from '@/types';

export const certificates: Certificate[] = [
  {
    id: 'cert-1',
    userId: 'student-1',
    courseId: 'course-4',
    courseTitle: '商业英语沟通技巧',
    courseCover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=business%20english%20course%20cover%20professional%20office%20setting%20with%20english%20words&image_size=landscape_16_9',
    certificateNo: 'CERT-2024-0615-0001',
    issuedAt: '2024-06-15',
    score: 95,
    studentName: '李小明',
    teacherName: 'Emily Chen',
  },
];

export const getCertificateById = (id: string): Certificate | undefined => {
  return certificates.find(c => c.id === id);
};

export const getCertificateByNo = (certificateNo: string): Certificate | undefined => {
  return certificates.find(c => c.certificateNo === certificateNo);
};

export const getCertificatesByUserId = (userId: string): Certificate[] => {
  return certificates.filter(c => c.userId === userId);
};

export const generateCertificateNo = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `CERT-${year}-${month}${day}-${random}`;
};

export const createCertificate = (
  userId: string,
  courseId: string,
  courseTitle: string,
  studentName: string,
  teacherName: string,
  score: number,
  courseCover?: string
): Certificate => {
  const certificate: Certificate = {
    id: `cert-${Date.now()}`,
    userId,
    courseId,
    courseTitle,
    courseCover,
    certificateNo: generateCertificateNo(),
    issuedAt: new Date().toISOString().split('T')[0],
    score,
    studentName,
    teacherName,
  };
  certificates.push(certificate);
  return certificate;
};
