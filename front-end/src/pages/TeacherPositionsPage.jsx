import { useEffect, useState } from "react";
import { Button, Drawer, Form, Input, Switch, Table, Tag, message } from "antd";
import { teacherPositionApi } from "../api/teacherPosition.api";

export default function TeacherPositionsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  async function fetchPositions() {
    try {
      setLoading(true);
      const res = await teacherPositionApi.list();
      setItems(res.data?.data || []);
    } catch (e) {
      console.error("Upload failed:", e); // dùng đến e rồi thì hết lỗi
      message.error("Không lấy được danh sách vị trí công tác");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPositions();
  }, []);

  const columns = [
    {
      title: "STT",
      width: 70,
      render: (_, __, idx) => idx + 1,
    },
    { title: "Mã", dataIndex: "code", width: 120 },
    { title: "Tên vị trí", dataIndex: "name" },
    { title: "Mô tả", dataIndex: "des" },
    {
      title: "Trạng thái",
      width: 140,
      render: (_, r) =>
        r.isActive ? <Tag color="green">Đang hoạt động</Tag> : <Tag>Ngừng</Tag>,
    },
  ];

  async function onCreate(values) {
    try {
      // Tạo mới vị trí công tác
      await teacherPositionApi.create({
        code: values.code?.trim(),
        name: values.name?.trim(),
        des: values.des || "",
        isActive: values.isActive ?? true,
      });
      message.success("Tạo vị trí công tác thành công");
      setOpen(false);
      form.resetFields();
      fetchPositions();
    } catch (e) {
      message.error(e?.response?.data?.message || "Tạo vị trí thất bại");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold">Danh sách vị trí công tác</div>

        <div className="flex gap-2">
          <Button onClick={fetchPositions}>Tải lại</Button>
          <Button type="primary" onClick={() => setOpen(true)}>
            Tạo mới
          </Button>
        </div>
      </div>

      <div className="p-3 bg-white rounded-2xl">
        <Table
          rowKey={(r) => r._id}
          columns={columns}
          dataSource={items}
          loading={loading}
          pagination={false}
        />
      </div>

      <Drawer
        title="Tạo mới vị trí công tác"
        open={open}
        onClose={() => setOpen(false)}
        width={520}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ isActive: true }}
          onFinish={onCreate}
        >
          <Form.Item
            label="Mã vị trí"
            name="code"
            rules={[{ required: true, message: "Vui lòng nhập mã" }]}
          >
            <Input placeholder="VD: GVBM" />
          </Form.Item>

          <Form.Item
            label="Tên vị trí"
            name="name"
            rules={[{ required: true, message: "Vui lòng nhập tên vị trí" }]}
          >
            <Input placeholder="VD: Giáo viên bộ môn" />
          </Form.Item>

          <Form.Item label="Mô tả" name="des">
            <Input.TextArea rows={3} placeholder="Nhập mô tả..." />
          </Form.Item>

          <Form.Item
            label="Trạng thái hoạt động"
            name="isActive"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)}>Huỷ</Button>
            <Button type="primary" htmlType="submit">
              Lưu
            </Button>
          </div>
        </Form>
      </Drawer>
    </div>
  );
}
