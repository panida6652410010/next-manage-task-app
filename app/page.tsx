import Image from "next/image";
import Task from "@/assets/manage-task.png";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col justify-center items-center h-screen bg-pink-50">
      <Image src={Task} alt="Task" width={150} height={150} />
      <h1 className="text-2xl font-bold mt-10 text-pink-600">
        Manage Task App
      </h1>
      <h1 className="text-2xl font-bold text-pink-500">บันทึกงานที่ต้องทำ</h1>
      <Link
        href={"/alltask"}
        className="bg-pink-500 hover:bg-pink-700 text-white px-10 py-2 mt-5 rounded-lg transition-colors"
      >
        เข้าใช้งาน
      </Link>
    </div>
  );
}
