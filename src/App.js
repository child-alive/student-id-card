import React, { useState, useEffect } from "react";

export default function StudentUniformCard() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    uniform_id: "",
    student_name: "",
    gender: "男",
    class_name: "",
    phone: "",
    teacher: "",
    school: "",
    student_number: "",
  });
  const [error, setError] = useState("");
  const [logoError, setLogoError] = useState(false);


  // 从 URL 获取二维码 id
  const query = new URLSearchParams(window.location.search);
  const uniformId = query.get("id") || "TEST123";

  // 颜色主题配置表
  const themes = {
    皇城根小学: { main: "#2563EB", gradient: "from-blue-50 to-indigo-100" },
    启明高中: { main: "#F59E0B", gradient: "from-yellow-50 to-orange-100" },
    晨光小学: { main: "#10B981", gradient: "from-green-50 to-emerald-100" },
    default: { main: "#6366F1", gradient: "from-blue-50 to-indigo-100" },
  };

  // 获取当前学校主题
  const currentTheme =
    themes[student?.school] || themes[form.school] || themes.default;

  // ✅ 修正版 useEffect —— 防止死循环请求
  useEffect(() => {
    let didCancel = false; // 防止组件卸载后仍改状态

    if (!uniformId) {
      setError("❌ 未检测到二维码编号 id 参数");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch(`https://1367101423-hkd24jyuia.ap-beijing.tencentscf.com/?id=${uniformId}`);
        const data = await res.json();

        if (!didCancel) {
          console.log("✅ 查询结果：", data);
          if (data.exists) {
            setStudent(data.record);
          } else {
            setForm((f) => ({ ...f, uniform_id: uniformId }));
          }
          setLoading(false);
        }
      } catch (err) {
        if (!didCancel) {
          console.error("❌ 服务器响应错误详情:", err);
          setError("⚠️ 无法连接服务器：" + err.message);
          setLoading(false);
        }
      }
    };

    fetchData();

    // 清理函数`
    return () => {

      didCancel = true;
    };
  }, []); // 👈 依赖数组为空，只运行一次

  // 绑定提交
  const handleSubmit = async () => {
    setError("");
    try {
      const res = await fetch('https://1367101423-hkd24jyuia.ap-beijing.tencentscf.com/bind', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'bind',
          uniform_id: form.uniform_id,
          student_name: form.student_name,
          gender: form.gender,
          class_name: form.class_name,
          student_number: form.student_number,
          phone: form.phone,
          teacher: form.teacher,
          school: form.school,
        }),
      });

      const data = await res.json();
      console.log("📦 后端返回:", data);

      if (data.success) {  // ✅ 注意这里改了
        alert('✅ 绑定成功！');
        setStudent(data.record);
      } else {
        alert('❌ 绑定失败：' + (data.msg || '未知错误'));
      }

    } catch (err) {
      setError("❌ 提交失败：" + err.message);
    }
  };



  if (loading) return <div className="p-8 text-center">加载中...</div>;
  if (error) return <div className="p-8 text-red-500 text-center">{error}</div>;

  // 校徽图片路径
  const logoSrc = student?.school
    ? `/logos/${student.school}.png`
    : "/school-logo.png";

  // 🌈 已绑定卡片
  if (student)
    return (
      <div
        className={`min-h-screen flex justify-center items-center bg-gradient-to-br ${currentTheme.gradient} p-4`}
      >
        <div
          className="bg-white rounded-2xl shadow-lg w-full max-w-sm p-6 border transition-transform duration-300 hover:scale-[1.01]"
          style={{ borderColor: currentTheme.main }}
        >
          <div className="flex flex-col items-center">
            <img
              src={!logoError && student?.school ? `/logos/${student.school}.PNG` : "/school-logo.png"}
              alt="校徽"
              onError={() => setLogoError(true)}
              className="w-20 h-20 mb-2"
            />



            <h2
              className="text-xl font-bold mb-1"
              style={{ color: currentTheme.main }}
            >
              {student.school || "星辰中学"}
            </h2>
            <p className="text-gray-500 mb-4">电子身份卡</p>
          </div>
          <div className="space-y-2">
            <InfoRow label="学校" value={student.school} />
            <InfoRow label="姓名" value={student.student_name} />
            <InfoRow label="性别" value={student.gender} />
            <InfoRow label="班级" value={student.class_name} />
            <InfoRow label="学号" value={student.student_number || '—'} />
            {student.teacher && <InfoRow label="班主任" value={student.teacher} />}
            {student.phone && <InfoRow label="联系电话" value={student.phone} />}

          </div>
          <div className="mt-6 text-center text-sm text-gray-400">
            绑定时间：{new Date(student.bind_time).toLocaleString()}
          </div>
        </div>
      </div>
    );

  // 🌈 未绑定表单
  return (
    <div
      className={`min-h-screen flex justify-center items-center bg-gradient-to-br ${currentTheme.gradient} p-4`}
    >
      <div
        className="bg-white rounded-2xl shadow-lg w-full max-w-sm p-6 border transition-all"
        style={{ borderColor: currentTheme.main }}
      >
        <h2
          className="text-lg font-bold text-center mb-4"
          style={{ color: currentTheme.main }}
        >
          校服绑定信息
        </h2>

        <div className="space-y-3">
          <FormRow label="学校" name="school" form={form} setForm={setForm} />
          <FormRow label="姓名" name="student_name" form={form} setForm={setForm} />
          <FormRow label="性别" name="gender" type="select" form={form} setForm={setForm} />
          <FormRow label="班级" name="class_name" form={form} setForm={setForm} />
          <FormRow label="学号" name="student_number" form={form} setForm={setForm} />
          <FormRow label="班主任" name="teacher" form={form} setForm={setForm} />
          <FormRow label="联系电话" name="phone" form={form} setForm={setForm} />
        </div>

        <button
          onClick={handleSubmit}
          className="mt-6 w-full text-white py-2 rounded-lg hover:opacity-90 active:scale-95 transition-all"
          style={{ backgroundColor: currentTheme.main }}
        >
          立即绑定
        </button>

        {error && <p className="mt-3 text-red-500 text-sm text-center">{error}</p>}
      </div>
    </div>
  );
}

// 通用信息行
function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between border-b py-1 text-gray-700">
      <span>{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

// 通用表单行
function FormRow({ label, name, form, setForm, type = "text" }) {
  return (
    <div>
      <label className="text-gray-600 text-sm">{label}</label>
      {type === "select" ? (
        <select
          className="w-full border rounded-md p-2 mt-1"
          value={form[name]}
          onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        >
          <option>男</option>
          <option>女</option>
        </select>
      ) : (
        <input
          type="text"
          className="w-full border rounded-md p-2 mt-1"
          value={form[name]}
          onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        />
      )}
    </div>
  );
}