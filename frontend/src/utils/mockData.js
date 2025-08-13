export const mockData = {
  folders: [
    {
      id: '1',
      name: 'Mathematics',
      description: 'Mathematics question papers and study materials',
      createdAt: 'Mar 10, 2024',
      paperCount: 2
    },
    {
      id: '2',
      name: 'Physics',
      description: 'Physics question papers and lab reports',
      createdAt: 'Mar 11, 2024',
      paperCount: 1
    },
    {
      id: '3',
      name: 'HCAI',
      description: 'Human-Computer AI Interaction materials',
      createdAt: 'Mar 12, 2024',
      paperCount: 1
    }
  ],
  papers: [
    {
      id: '1',
      folderId: '1',
      title: 'Calculus Midterm Exam 2024.pdf',
      uploadedAt: 'Mar 10, 2024',
      size: '245 KB'
    },
    {
      id: '2',
      folderId: '1',
      title: 'Linear Algebra Final Paper.pdf',
      uploadedAt: 'Mar 15, 2024',
      size: '189 KB'
    },
    {
      id: '3',
      folderId: '2',
      title: 'Quantum Physics Assignment.pdf',
      uploadedAt: 'Mar 11, 2024',
      size: '312 KB'
    },
    {
      id: '4',
      folderId: '3',
      title: 'AI Ethics Research Paper.pdf',
      uploadedAt: 'Mar 12, 2024',
      size: '456 KB'
    }
  ]
};

// Helper function to generate sample data if needed
export const generateSampleData = () => {
  return mockData;
};