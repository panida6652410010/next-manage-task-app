"use client";
import Image from "next/image";
import Task from "@/assets/manage-task.png";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Task = {
  id: string;
  title: string;
  detail: string;
  is_completed: boolean;
  image_url: string;
  created_at: string;
  update_at: string;
};

export default function Page() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const fetchTasks = async () => {
      const { data, error } = await supabase
        .from("task_tb")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        alert("พบปัญหาในการใช้งาน ");
        return;
      }
      if (data) setTasks(data as Task[]);
    };
    fetchTasks();
  }, []);

  const handleDeleteTaskClick = async (id: string, image_url: string) => {
    if (confirm("คุณต้องการลบงานนี้ใช่หรือไม่")) {
      if (image_url) {
        const image_name = image_url.split("/").pop();
        const { error } = await supabase.storage
          .from("task_bk")
          .remove([image_name as string]);
        if (error) {
          alert("พบปัญหาในการลบรูปภาพ");
          console.log(error.message);
          return;
        }
      }
      const { error } = await supabase.from("task_tb").delete().eq("id", id);
      if (error) {
        alert("พบปัญหาในการลบข้อมูล");
        console.log(error.message);
        return;
      }
      setTasks(tasks.filter((task) => task.id !== id));
    }
  };

  return (
    <div className="container mx-auto">
      <div className="flex flex-col justify-center items-center mt-20">
        <Image src={Task} alt="Task" width={150} height={150} />
        <h1 className="text-2xl font-bold mt-10 text-pink-600">
          Manage Task App
        </h1>
        <h1 className="text-2xl font-bold text-pink-500">บันทึกงานที่ต้องทำ</h1>
      </div>
      <div className="flex justify-end my-5">
        <Link
          href={"/addtask"}
          className="bg-pink-500 hover:bg-pink-700 px-5 py-2 text-white rounded pointer transition-colors"
        >
          เพิ่มงาน
        </Link>
      </div>
      <div className="flex justify-center text-center overflow-x-auto">
        <table className="border text-sm min-w-[700px]">
          <thead className="border bg-pink-100">
            <tr>
              <th className="border p-2 text-pink-700">รูป</th>
              <th className="border p-2 text-pink-700">งานที่ต้องทำ</th>
              <th className="border p-2 text-pink-700">รายละเอียด</th>
              <th className="border p-2 text-pink-700">สถานะ</th>
              <th className="border p-2 text-pink-700">วันที่เพิ่ม</th>
              <th className="border p-2 text-pink-700">งานที่แก้ไข</th>
              <th className="border p-2 text-pink-700">action</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-pink-50">
                <td className="border p-2">
                  {task.image_url ? (
                    <Image
                      src={task.image_url}
                      alt={`logo-${task.id}`}
                      width={50}
                      height={50}
                      style={{ objectFit: "cover", borderRadius: "4px" }}
                    />
                  ) : (
                    "-"
                  )}
                </td>
                <td className="border p-2">{task.title}</td>
                <td className="border p-2">{task.detail}</td>
                <td className="border p-2">
                  {task.is_completed ? (
                    <span className="text-green-600 font-semibold">
                      เสร็จสิ้น
                    </span>
                  ) : (
                    <span className="text-red-400 font-semibold">
                      ยังไม่เสร็จสิ้น
                    </span>
                  )}
                </td>
                <td className="border p-2">
                  {new Date(task.created_at).toLocaleString()}
                </td>
                <td className="border p-2">
                  {new Date(task.update_at).toLocaleString()}
                </td>
                <td className="border p-2">
                  <Link
                    href={"/edittask/" + task.id}
                    className="mr-2 text-pink-600 hover:text-pink-700"
                  >
                    แก้ไข
                  </Link>
                  <button
                    className="cursor-pointer text-pink-500 hover:text-pink-700"
                    onClick={() =>
                      handleDeleteTaskClick(task.id, task.image_url)
                    }
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-center mt-10">
        <Link href={"/"} className="text-pink-500 hover:text-pink-700">
          กลับไปหน้าแรก
        </Link>
      </div>
    </div>
  );
}
