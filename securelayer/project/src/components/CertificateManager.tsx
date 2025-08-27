import React, { useState, useEffect } from 'react';
import { Download, Eye, Trash2, Upload, FileText, CheckCircle, XCircle } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, addDoc, deleteDoc, query, orderBy, writeBatch } from 'firebase/firestore';
import { firebaseConfig } from '../firebase/config';
import toast from 'react-hot-toast';
import Papa from 'papaparse';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

interface Certificate {
  id: string;
  certificateNumber: string;
  studentName: string;
  course: string;
  issueDate: string;
  validUntil: string;
  grade: string;
  instructor: string;
  certificateUrl?: string;
  timestamp: any;
}

const CertificateManager: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewCertificate, setViewCertificate] = useState<Certificate | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [filter, setFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const certificatesRef = collection(db, 'certificates');
      const q = query(certificatesRef, orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      
      const certificateData: Certificate[] = [];
      snapshot.forEach((doc) => {
        certificateData.push({
          id: doc.id,
          ...doc.data() as Omit<Certificate, 'id'>
        });
      });
      
      setCertificates(certificateData);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      toast.error('Failed to load certificates');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const batch = writeBatch(db);
          const certificatesRef = collection(db, 'certificates');
          const data = results.data as any[];
          
          // Validate required fields
          const requiredFields = ['certificateNumber', 'studentName', 'course', 'issueDate', 'validUntil'];
          const isValid = data.every(row => 
            requiredFields.every(field => row[field] && row[field].trim() !== '')
          );

          if (!isValid) {
            toast.error('CSV file is missing required fields');
            setIsUploading(false);
            return;
          }

          // Process in batches of 20 for better performance
          const batchSize = 20;
          const totalBatches = Math.ceil(data.length / batchSize);

          for (let i = 0; i < data.length; i += batchSize) {
            const batch = writeBatch(db);
            const currentBatch = data.slice(i, i + batchSize);

            for (const row of currentBatch) {
              // Check if certificate number already exists
              const existingCert = certificates.find(cert => 
                cert.certificateNumber === row.certificateNumber
              );

              if (existingCert) {
                // Skip or update existing certificate
                continue;
              }

              const newCertRef = doc(collection(db, 'certificates'));
              batch.set(newCertRef, {
                certificateNumber: row.certificateNumber,
                studentName: row.studentName,
                course: row.course,
                issueDate: row.issueDate,
                validUntil: row.validUntil,
                grade: row.grade || '',
                instructor: row.instructor || '',
                certificateUrl: row.certificateUrl || '',
                timestamp: new Date()
              });
            }

            await batch.commit();
            setUploadProgress(Math.min(100, Math.round(((i + batchSize) / data.length) * 100)));
          }

          toast.success(`Successfully uploaded ${data.length} certificates`);
          fetchCertificates();
        } catch (error) {
          console.error('Error uploading certificates:', error);
          toast.error('Failed to upload certificates');
        } finally {
          setIsUploading(false);
          setUploadProgress(0);
          // Reset file input
          event.target.value = '';
        }
      },
      error: (error) => {
        console.error('Error parsing CSV:', error);
        toast.error('Failed to parse CSV file');
        setIsUploading(false);
      }
    });
  };

  const deleteCertificate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certificate? This action cannot be undone.')) {
      return;
    }
    
    try {
      const certificateRef = doc(db, 'certificates', id);
      await deleteDoc(certificateRef);
      
      // Update local state
      setCertificates(certificates.filter(cert => cert.id !== id));
      
      if (viewCertificate?.id === id) {
        setViewCertificate(null);
      }
      
      toast.success('Certificate deleted successfully');
    } catch (error) {
      console.error('Error deleting certificate:', error);
      toast.error('Failed to delete certificate');
    }
  };

  const downloadCsvTemplate = () => {
    const headers = ['certificateNumber', 'studentName', 'course', 'issueDate', 'validUntil', 'grade', 'instructor', 'certificateUrl'];
    const csvContent = headers.join(',') + '\n' + 
      'SL-2024-001,John Smith,Cybersecurity Fundamentals,2024-01-15,2027-01-15,A+,Dr. Sarah Johnson,\n' +
      'SL-2024-002,Emily Davis,Ethical Hacking Certification,2024-02-20,2027-02-20,A,Prof. Michael Chen,';
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'certificate_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredCertificates = certificates.filter(cert => {
    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        cert.certificateNumber.toLowerCase().includes(searchLower) ||
        cert.studentName.toLowerCase().includes(searchLower) ||
        cert.course.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Certificate Management</h2>
        <div className="flex space-x-2">
          <button 
            onClick={downloadCsvTemplate}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center"
          >
            <Download size={18} className="mr-2" />
            CSV Template
          </button>
          <label className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg cursor-pointer flex items-center">
            <Upload size={18} className="mr-2" />
            Upload CSV
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              onChange={handleFileUpload}
              disabled={isUploading}
            />
          </label>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search certificates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button 
          onClick={() => fetchCertificates()}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
        >
          Refresh
        </button>
      </div>

      {/* Upload Progress */}
      {isUploading && (
        <div className="mb-6">
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-blue-600 h-2.5 rounded-full" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-2">Uploading certificates... {uploadProgress}%</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      ) : filteredCertificates.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No certificates found
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Certificate Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCertificates.map((certificate) => (
                <tr key={certificate.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{certificate.certificateNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{certificate.studentName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{certificate.course}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{new Date(certificate.issueDate).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setViewCertificate(certificate)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => deleteCertificate(certificate.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Certificate Detail Modal */}
      {viewCertificate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Certificate Details</h3>
                <button 
                  onClick={() => setViewCertificate(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  &times;
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Certificate Number</h4>
                  <p className="text-gray-900">{viewCertificate.certificateNumber}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Student Name</h4>
                  <p className="text-gray-900">{viewCertificate.studentName}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Course</h4>
                  <p className="text-gray-900">{viewCertificate.course}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Issue Date</h4>
                  <p className="text-gray-900">{new Date(viewCertificate.issueDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Valid Until</h4>
                  <p className="text-gray-900">{new Date(viewCertificate.validUntil).toLocaleDateString()}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Grade</h4>
                  <p className="text-gray-900">{viewCertificate.grade || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Instructor</h4>
                  <p className="text-gray-900">{viewCertificate.instructor || 'N/A'}</p>
                </div>
              </div>

              {viewCertificate.certificateUrl && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Certificate URL</h4>
                  <a 
                    href={viewCertificate.certificateUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {viewCertificate.certificateUrl}
                  </a>
                </div>
              )}

              <div className="flex justify-end space-x-4 mt-8">
                <button
                  onClick={() => setViewCertificate(null)}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificateManager;