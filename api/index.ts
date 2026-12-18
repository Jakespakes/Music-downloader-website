import app from './app.ts'

const port: number = 3000;

app.listen(port, '0.0.0.0', () => {
  console.log(`Server is running on port ${port}`);
})