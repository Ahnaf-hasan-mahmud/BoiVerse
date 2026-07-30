```bash
cd backend
```
Install the dependencies:
```bash
npm install
```
Create a `.env` file in the `backend` folder and add your configuration:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=boiverse
JWT_SECRET=your_super_secret_jwt_key
```
Start the development server:
```bash
npm run dev
```
### 3. Frontend Setup
Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
```
Install the dependencies:
```bash
npm install
```
Create a `.env.local` file in the `frontend` folder (optional, if your backend isn't on port 5000):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```
Start the Next.js development server:
```bash
npm run dev
```
### 4. Access the Application
Open your browser and navigate to: [http://localhost:3000](http://localhost:3000)
---
## 📝 Usage Notes
- The platform supports real-time capabilities. For the best experience, try logging into two different accounts in separate browsers or incognito windows to test live chat and exchange notifications.
- Book and profile images are saved to the `backend/uploads` directory.
---
*Happy Reading and Exchanging!* 📖
