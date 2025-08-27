import React, { useState } from 'react';
import { validateFile, generateSecureFilename, logSecurityEvent } from '../services/securityService';

interface SecureFileUploadProps {
  allowedTypes: string[];
  maxSizeInMB: number;
  onFileUpload: (file: File, secureFilename: string) => Promise<void>;
  userId?: string;
}

const SecureFileUpload: React.FC<SecureFileUploadProps> = ({
  allowedTypes,
  maxSizeInMB,
  onFileUpload,
  userId = 'anonymous'
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      
      // Validate file using our security service
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
      const isValid = validateFile(selectedFile, allowedTypes, maxSizeInBytes);
      
      if (isValid) {
        setFile(selectedFile);
      } else {
        setFile(null);
        setError('Invalid file. Please check file type and size.');
        
        // Log security event for invalid file upload attempt
        logSecurityEvent('invalid_file_upload_attempt', {
          filename: selectedFile.name,
          fileType: selectedFile.type,
          fileSize: selectedFile.size,
          allowedTypes,
          maxSize: maxSizeInBytes
        }, userId);
      }
    }
  };
  
  const handleUpload = async () => {
    if (!file) return;
    
    try {
      setUploading(true);
      
      // Generate secure filename
      const secureFilename = generateSecureFilename(file.name);
      
      // Call the provided upload handler
      await onFileUpload(file, secureFilename);
      
      // Log successful upload
      logSecurityEvent('file_upload_success', {
        originalFilename: file.name,
        secureFilename,
        fileType: file.type,
        fileSize: file.size
      }, userId);
      
      // Reset state
      setFile(null);
      setError('');
    } catch (err) {
      console.error('Upload error:', err);
      setError('Failed to upload file. Please try again.');
      
      // Log upload failure
      logSecurityEvent('file_upload_failure', {
        originalFilename: file.name,
        fileType: file.type,
        fileSize: file.size,
        error: err instanceof Error ? err.message : 'Unknown error'
      }, userId);
    } finally {
      setUploading(false);
    }
  };
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-medium mb-4">Secure File Upload</h3>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select File
        </label>
        <input
          type="file"
          onChange={handleFileChange}
          className="w-full p-2 border border-gray-300 rounded-md"
          disabled={uploading}
        />
        <p className="mt-1 text-sm text-gray-500">
          Allowed types: {allowedTypes.join(', ')} | Max size: {maxSizeInMB}MB
        </p>
      </div>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md">
          {error}
        </div>
      )}
      
      {file && (
        <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-md">
          File selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)}MB)
        </div>
      )}
      
      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className={`w-full py-2 px-4 rounded-md ${!file || uploading
          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
          : 'bg-blue-600 text-white hover:bg-blue-700'}`}
      >
        {uploading ? 'Uploading...' : 'Upload File'}
      </button>
    </div>
  );
};

export default SecureFileUpload;