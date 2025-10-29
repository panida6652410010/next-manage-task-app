"use client";

import Image from "next/image";
import Task from "@/assets/manage-task.png";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter, useParams } from "next/navigation";

export default function Page() {
  const router = useRouter();
  const id = useParams().id;

  const [title, setTitle] = useState<string>("");
  const [detail, setDetail] = useState<string>("");
  const [is_completed, setIsCompleted] = useState<boolean>(false);
  const [image_file, setImageFile] = useState<File | null>(null);
  const [preview_file, setPreviewFile] = useState<string>("");
  const [old_image_file, setOldImageFile] = useState<string>("");

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from("task_tb")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        alert("พบปัญหาในการดึงข้อมูลงานเก่า");
        console.log(error.message);
        return;
      }

      if (data) {
        setTitle(data.title);
        setDetail(data.detail);
        setIsCompleted(data.is_completed);
        setPreviewFile(data.image_url);
        setOldImageFile(data.image_url);
      }
    };
    fetchData();
  }, [id]);

  const handleSelectImagePreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) setPreviewFile(URL.createObjectURL(file as Blob));
  };

  const handleUploadAndUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    let image_url = preview_file || "";

    if (image_file) {
      if (old_image_file) {
        const image_name = old_image_file.split("/").pop();
        const { error } = await supabase.storage
          .from("task_bk")
          .remove([image_name as string]);
        if (error) {
          alert("พบปัญหาในการลบรูปภาพ");
          console.log(error.message);
          return;
        }
      }

      const new_image_file_name = `${Date.now()}-${image_file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("task_bk")
        .upload(new_image_file_name, image_file);
      if (uploadError) {
        alert("เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
        console.log(uploadError.message);
        return;
      } else {
        const { data } = supabase.storage
          .from("task_bk")
          .getPublicUrl(new_image_file_name);
        image_url = data.publicUrl;
      }
    }

    const { error: updateError } = await supabase
      .from("task_tb")
      .update({
        title,
        detail,
        is_completed,
        image_url,
        update_at: new Date().toISOString(), // แก้ไขตรงนี้ เพิ่ม ()
      })
      .eq("id", id);

    if (updateError) {
      alert("เกิดข้อผิดพลาดในการบันทึกการแก้ไขข้อมูล");
      console.log(updateError.message);
      return;
    }

    alert("บันทึกแก้ไขข้อมูลเรียบร้อย");
    router.push("/alltask");
  };

  return (
    <main className="w-10/12 mx-auto">
      <div className="flex flex-col justify-center items-center mt-20">
        <Image src={Task} alt="Task" width={150} height={150} />
        <h1 className="text-2xl font-bold mt-10 text-pink-600">
          Manage Task App
        </h1>
        <h1 className="text-2xl font-bold text-pink-500">บันทึกงานที่ต้องทำ</h1>
      </div>

      <div className="mt-10 flex flex-col border border-pink-200 p-5 rounded-2xl bg-pink-50">
        <h1 className="text-center text-xl font-bold text-pink-600">
          แก้ไขงานเก่า
        </h1>
        <form onSubmit={handleUploadAndUpdate}>
          <div className="flex flex-col mt-5">
            <label className="text-lg font-bold text-pink-600" htmlFor="title">
              งานที่ทำ
            </label>
            <input
              id="title"
              type="text"
              className="border border-pink-300 rounded-lg p-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="flex flex-col mt-5">
            <label className="text-lg font-bold text-pink-600" htmlFor="detail">
              รายละเอียดงาน
            </label>
            <textarea
              id="detail"
              rows={5}
              className="border border-pink-300 rounded-lg p-2"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
            />
          </div>

          <div className="flex flex-col mt-5">
            <label
              className="text-lg font-bold text-pink-600"
              htmlFor="image_url"
            >
              อัปโหลดรูปภาพ
            </label>
            <input
              id="fileInput"
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleSelectImagePreview}
            />
            <label
              htmlFor="fileInput"
              className="bg-pink-500 rounded-lg p-2 text-white cursor-pointer w-24 text-center"
            >
              เลือกรูป
            </label>
            {preview_file && (
              <div className="mt-3">
                <Image
                  src={preview_file}
                  alt="preview"
                  width={100}
                  height={100}
                  className="rounded-md"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col mt-5">
            <label htmlFor="status" className="text-lg font-bold text-pink-600">
              สถานะงาน
            </label>
            <select
              id="status"
              className="border border-pink-300 rounded-lg p-2"
              value={is_completed ? "1" : "0"}
              onChange={(e) => setIsCompleted(e.target.value === "1")}
            >
              <option value="0">ยังไม่เสร็จสิ้น</option>
              <option value="1">เสร็จสิ้น</option>
            </select>
          </div>

          <div className="flex flex-col mt-5">
            <button
              type="submit"
              className="bg-pink-500 hover:bg-pink-700 rounded-lg p-2 text-white transition-colors"
            >
              บันทึกแก้ไขงาน
            </button>
          </div>
        </form>

        <div className="flex justify-center mt-10">
          <Link href={"/"} className="text-pink-500 hover:text-pink-700">
            กลับไปหน้าแรก
          </Link>
        </div>
      </div>
    </main>
  );
}
