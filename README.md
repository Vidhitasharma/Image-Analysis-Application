# 🔮 Gemini Vision AI - Full-Stack Image Analysis Application

A modern, production-ready full-stack application for AI-powered image analysis using Google's Gemini Vision API. Features a beautiful dark-mode web interface, REST API backend, and Docker deployment support.

![Tech Stack](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

## ✨ Features

### 🎯 Analysis Modes
- **Comprehensive**: Full analysis with natural language description, OCR, and structured JSON output
- **OCR**: Text extraction only
- **Description**: Natural language description of image content
- **Objects**: Object detection and identification

### 🚀 Key Capabilities
- ✅ Modern, responsive web interface with dark mode
- ✅ Drag-and-drop image upload
- ✅ Batch processing (up to 10 images)
- ✅ Real-time analysis with loading states
- ✅ Save and download results as JSON
- ✅ RESTful API for integration
- ✅ Docker support for easy deployment
- ✅ Comprehensive logging and error handling

## 📁 Project Structure

```
pro_im/
├── backend/
│   ├── main.py              # FastAPI server
│   └── check_models.py      # Available models checker
├── frontend/
│   ├── index.html           # Main web interface
│   └── static/
│       ├── css/
│       │   └── styles.css   # Premium dark-mode styling
│       └── js/
│           └── app.js       # Frontend logic
├── outputs/                 # Analysis results (auto-generated)
├── .env                     # Environment variables
├── .env.example             # Environment template
├── requirements.txt         # Python dependencies
├── Dockerfile              # Docker configuration
├── docker-compose.yml      # Docker Compose setup
└── README.md              # This file
```

## 🛠️ Setup & Installation

### Prerequisites
- Python 3.11+
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))
- Docker (optional, for containerized deployment)

### Method 1: Local Development

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd pro_im
```

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Configure environment**
```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your API key
# GEMINI_API_KEY=your_actual_api_key_here
```

4. **Run the application**
```bash
python backend/main.py
```

5. **Access the application**
- Web Interface: http://localhost:8000
- API Documentation: http://localhost:8000/docs
- Health Check: http://localhost:8000/api/health

### Method 2: Docker Deployment

1. **Build and run with Docker Compose**
```bash
docker-compose up --build
```

2. **Access the application**
- Web Interface: http://localhost:8000

3. **Stop the application**
```bash
docker-compose down
```

## 📖 Usage

### Web Interface

1. **Select Analysis Mode**: Choose from Comprehensive, OCR, Description, or Objects
2. **Upload Images**: Drag & drop or click to select up to 10 images
3. **Analyze**: Click "Analyze Images" and wait for results
4. **Download**: Export results as JSON

### API Endpoints

#### Health Check
```bash
GET /api/health
```

#### List Available Models
```bash
GET /api/models
```

#### Analyze Single Image
```bash
POST /api/analyze
Content-Type: multipart/form-data

Parameters:
- file: Image file
- mode: Analysis mode (comprehensive|ocr|description|objects)
- save_result: Save to file (default: true)
```

#### Batch Analysis
```bash
POST /api/batch-analyze
Content-Type: multipart/form-data

Parameters:
- files: Multiple image files
- mode: Analysis mode
```

### Example API Usage

```python
import requests

# Single image analysis
with open('image.jpg', 'rb') as f:
    response = requests.post(
        'http://localhost:8000/api/analyze',
        files={'file': f},
        data={'mode': 'comprehensive'}
    )
    print(response.json())
```

## 🎨 Technology Stack

### Backend
- **FastAPI**: Modern Python web framework
- **Uvicorn**: ASGI server
- **Google Gemini API**: AI vision capabilities
- **Pydantic**: Data validation
- **Python-dotenv**: Environment management

### Frontend
- **Vanilla JavaScript**: No frameworks, pure performance
- **Modern CSS**: Custom dark-mode design with gradients
- **HTML5**: Semantic markup
- **Fetch API**: Async HTTP requests

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration

## 🔒 Security

- API keys stored in environment variables (never committed)
- Input validation on all endpoints
- File type verification for uploads
- CORS configured for security
- `.gitignore` configured to exclude sensitive data

## 📊 Features in Detail

### Analysis Modes

**Comprehensive Mode**
- Natural language image description
- Complete OCR text extraction
- Structured JSON data output

**OCR Mode**
- Focused text extraction
- Structured format
- Ideal for documents

**Description Mode**
- Detailed visual description
- Scene understanding
- Object relationships

**Objects Mode**
- Object detection
- Element identification
- Spatial relationships

## 🚀 Deployment

### Production Deployment

1. Set production environment variables
2. Use HTTPS/SSL certificates
3. Configure proper CORS origins
4. Set up logging and monitoring
5. Use production-grade ASGI server configuration

### Environment Variables

```env
GEMINI_API_KEY=your_api_key_here
```

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Powered by Google Gemini Vision API
- Built with modern web technologies
- Designed for developers and businesses

## 📧 Support

For issues, questions, or suggestions, please open an issue on GitHub.
