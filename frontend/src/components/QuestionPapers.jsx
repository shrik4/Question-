import React, { useState, useEffect } from 'react';
import { Search, FolderPlus, Upload, FileText, Calendar, X, ArrowLeft, File, Download } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useToast } from '../hooks/use-toast';
import { mockData } from '../utils/mockData';

const QuestionPapers = () => {
  const [folders, setFolders] = useState([]);
  const [papers, setPapers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showUploadPaper, setShowUploadPaper] = useState(false);
  const [newFolder, setNewFolder] = useState({ name: '', description: '' });
  const [uploadData, setUploadData] = useState({ folderId: '', file: null });
  const [currentPage, setCurrentPage] = useState(1);
  const [isDragOver, setIsDragOver] = useState(false);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [viewMode, setViewMode] = useState('folders'); // 'folders' or 'papers'
  const { toast } = useToast();

  const itemsPerPage = 6;

  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = () => {
    const savedFolders = localStorage.getItem('questionPapersFolders');
    const savedPapers = localStorage.getItem('questionPapersPapers');
    
    if (savedFolders && savedPapers) {
      setFolders(JSON.parse(savedFolders));
      setPapers(JSON.parse(savedPapers));
    } else {
      setFolders(mockData.folders);
      setPapers(mockData.papers);
      localStorage.setItem('questionPapersFolders', JSON.stringify(mockData.folders));
      localStorage.setItem('questionPapersPapers', JSON.stringify(mockData.papers));
    }
  };

  const saveFolders = (updatedFolders) => {
    setFolders(updatedFolders);
    localStorage.setItem('questionPapersFolders', JSON.stringify(updatedFolders));
  };

  const savePapers = (updatedPapers) => {
    setPapers(updatedPapers);
    localStorage.setItem('questionPapersPapers', JSON.stringify(updatedPapers));
  };

  const handleCreateFolder = () => {
    if (!newFolder.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a folder name",
        variant: "destructive",
      });
      return;
    }

    const folder = {
      id: Date.now().toString(),
      name: newFolder.name,
      description: newFolder.description,
      createdAt: new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      }),
      paperCount: 0
    };

    const updatedFolders = [...folders, folder];
    saveFolders(updatedFolders);
    
    setNewFolder({ name: '', description: '' });
    setShowCreateFolder(false);
    
    toast({
      title: "Success",
      description: "Folder created successfully",
    });
  };

  const handleUploadPaper = () => {
    if (!uploadData.folderId || !uploadData.file) {
      toast({
        title: "Error",
        description: "Please select a folder and file",
        variant: "destructive",
      });
      return;
    }

    const paper = {
      id: Date.now().toString(),
      folderId: uploadData.folderId,
      title: uploadData.file.name,
      uploadedAt: new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      }),
      size: Math.round(uploadData.file.size / 1024) + ' KB'
    };

    const updatedPapers = [...papers, paper];
    savePapers(updatedPapers);

    // Update folder paper count
    const updatedFolders = folders.map(folder => 
      folder.id === uploadData.folderId 
        ? { ...folder, paperCount: folder.paperCount + 1 }
        : folder
    );
    saveFolders(updatedFolders);

    setUploadData({ folderId: '', file: null });
    setShowUploadPaper(false);
    
    toast({
      title: "Success",
      description: "Paper uploaded successfully",
    });
  };

  const handleFolderClick = (folder) => {
    setCurrentFolder(folder);
    setViewMode('papers');
    setCurrentPage(1);
    setSearchTerm('');
  };

  const handleBackToFolders = () => {
    setCurrentFolder(null);
    setViewMode('folders');
    setCurrentPage(1);
    setSearchTerm('');
  };

  const handleDownloadPDF = (paper) => {
    // Create a mock PDF download - in a real app this would download the actual file
    const link = document.createElement('a');
    link.href = '#'; // In real app, this would be the actual PDF URL
    link.download = paper.title;
    link.click();
    
    toast({
      title: "Download Started",
      description: `Downloading ${paper.title}`,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setUploadData({ ...uploadData, file });
    } else {
      toast({
        title: "Error",
        description: "Please select a PDF file only",
        variant: "destructive",
      });
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      setUploadData({ ...uploadData, file });
    } else {
      toast({
        title: "Error",
        description: "Please drop a PDF file only",
        variant: "destructive",
      });
    }
  };

  const filteredFolders = folders.filter(folder =>
    folder.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    folder.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPapers = papers.filter(paper =>
    paper.folderId === currentFolder?.id &&
    paper.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentItems = viewMode === 'folders' ? filteredFolders : filteredPapers;
  const totalPages = Math.ceil(currentItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayItems = currentItems.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-900 mb-2">Question Papers</h1>
          <p className="text-blue-600">Organize and manage your academic question papers</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <Button 
            onClick={() => setShowUploadPaper(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <Upload className="w-5 h-5 mr-2" />
            Upload Paper
          </Button>
          <Button 
            onClick={() => setShowCreateFolder(true)}
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
          >
            <FolderPlus className="w-5 h-5 mr-2" />
            Create Folder
          </Button>
        </div>

        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search by title, subject, or year..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-3 w-full rounded-lg border-blue-200 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center mb-6">
          <div className="flex items-center text-blue-600">
            {viewMode === 'folders' ? (
              <>
                <FolderPlus className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">Root</span>
              </>
            ) : (
              <>
                <button 
                  onClick={handleBackToFolders}
                  className="flex items-center text-blue-600 hover:text-blue-800 transition-colors mr-2"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  <span className="text-sm font-medium">Root</span>
                </button>
                <span className="text-blue-400 mx-2">/</span>
                <FolderPlus className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">{currentFolder?.name}</span>
              </>
            )}
          </div>
        </div>

        {/* Content Grid */}
        {viewMode === 'folders' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {displayItems.map((folder) => (
              <Card 
                key={folder.id} 
                className="hover:shadow-lg transition-all duration-200 border-blue-200 hover:border-blue-400 cursor-pointer"
                onClick={() => handleFolderClick(folder)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                        <FileText className="w-6 h-6 text-orange-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg text-blue-900">{folder.name}</CardTitle>
                        <div className="flex items-center text-sm text-blue-600 mt-1">
                          <Calendar className="w-4 h-4 mr-1" />
                          Created {folder.createdAt}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-blue-700 mb-3">
                    {folder.description}
                  </CardDescription>
                  <div className="flex items-center justify-between">
                    <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                      {folder.paperCount} PDF{folder.paperCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {displayItems.map((paper) => (
              <Card key={paper.id} className="hover:shadow-lg transition-all duration-200 border-blue-200 hover:border-blue-400">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                        <File className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg text-blue-900 truncate">{paper.title}</CardTitle>
                        <div className="flex items-center text-sm text-blue-600 mt-1">
                          <Calendar className="w-4 h-4 mr-1" />
                          Uploaded {paper.uploadedAt}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                      {paper.size}
                    </span>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="border-blue-300 text-blue-600 hover:bg-blue-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadPDF(paper);
                        }}
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Download
                      </Button>
                      <Button 
                        size="sm" 
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        View PDF
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {currentItems.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-blue-300 mx-auto mb-4" />
            {viewMode === 'folders' ? (
              <>
                <h3 className="text-xl font-medium text-blue-900 mb-2">No folders found</h3>
                <p className="text-blue-600">Create your first folder to get started</p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-medium text-blue-900 mb-2">No papers found</h3>
                <p className="text-blue-600">Upload your first paper to this folder</p>
              </>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="border-blue-300 text-blue-600 hover:bg-blue-50"
            >
              Previous
            </Button>
            <span className="px-4 py-2 text-blue-600">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="border-blue-300 text-blue-600 hover:bg-blue-50"
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Create Folder Modal */}
      <Dialog open={showCreateFolder} onOpenChange={setShowCreateFolder}>
        <DialogContent className="sm:max-w-[425px] bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-blue-900">Create New Folder</DialogTitle>
            <DialogDescription className="text-blue-600">
              Create a new folder to organize your question papers.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="folderName" className="text-blue-900 font-medium">
                Folder Name
              </Label>
              <Input
                id="folderName"
                placeholder="Enter folder name"
                value={newFolder.name}
                onChange={(e) => setNewFolder({ ...newFolder, name: e.target.value })}
                className="border-blue-200 focus:border-blue-500"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="folderDescription" className="text-blue-900 font-medium">
                Description (optional)
              </Label>
              <Textarea
                id="folderDescription"
                placeholder="Brief description of folder contents"
                value={newFolder.description}
                onChange={(e) => setNewFolder({ ...newFolder, description: e.target.value })}
                className="border-blue-200 focus:border-blue-500 min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowCreateFolder(false)}
              className="border-blue-300 text-blue-600 hover:bg-blue-50"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleCreateFolder}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Create Folder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Paper Modal */}
      <Dialog open={showUploadPaper} onOpenChange={setShowUploadPaper}>
        <DialogContent className="sm:max-w-[500px] bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-blue-900">Upload PDF Document</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label className="text-blue-900 font-medium">Select Storage Folder</Label>
              <Select value={uploadData.folderId} onValueChange={(value) => setUploadData({ ...uploadData, folderId: value })}>
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue placeholder="Root Directory" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="root">Root Directory</SelectItem>
                  {folders.map((folder) => (
                    <SelectItem key={folder.id} value={folder.id}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isDragOver ? 'border-blue-500 bg-blue-50' : 'border-blue-300'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <FileText className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                <div className="space-y-2">
                  <p className="text-blue-900 font-medium">Click to upload or drag and drop</p>
                  <p className="text-blue-600 text-sm">PDF files only (Max 10MB)</p>
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="fileInput"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('fileInput').click()}
                  className="mt-4 border-blue-300 text-blue-600 hover:bg-blue-50"
                >
                  Choose File
                </Button>
                {uploadData.file && (
                  <p className="mt-2 text-sm text-green-600">Selected: {uploadData.file.name}</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowUploadPaper(false)}
              className="border-blue-300 text-blue-600 hover:bg-blue-50"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUploadPaper}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Upload Document
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QuestionPapers;