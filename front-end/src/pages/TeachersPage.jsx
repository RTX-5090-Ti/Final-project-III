import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Button,
  Checkbox,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Pagination,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  message,
  Upload,
} from "antd";
import {
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { teacherApi } from "../api/teacher.api";
import { teacherPositionApi } from "../api/teacherPosition.api";
import { DEGREE_LEVELS } from "../constants/degreeLevels";
import reactLogo from "../assets/hacker_1338024.png";

export default function TeachersPage() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(false);
  const [positionsLoading, setPositionsLoading] = useState(false);

  // Search
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");

  // Drawer create
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  // Options vị trí công tác
  const [positions, setPositions] = useState([]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  async function fetchPositions() {
    try {
      setPositionsLoading(true);

      // gọi API
      const res = await teacherPositionApi.list();

      // ✅ chịu được cả 2 dạng:
      // - { data: { data: [...] } }
      // - { data: [...] }
      const list = res?.data?.data ?? res?.data ?? [];

      setPositions(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error("Không lấy được danh sách vị trí công tác:", e);
      message.error("Không lấy được danh sách vị trí công tác");
      setPositions([]);
    } finally {
      setPositionsLoading(false);
    }
  }

  async function fetchTeachers(
    page = pagination.page,
    limit = pagination.limit,
    qText = debouncedQ
  ) {
    try {
      setLoading(true);
      const res = await teacherApi.list(page, limit, qText);
      setRows(res.data?.data || []);
      setPagination(res.data?.pagination || pagination);
    } catch (e) {
      console.error("Upload failed:", e); // dùng đến e rồi thì hết lỗi
      message.error("Không lấy được danh sách giáo viên");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPositions();
  }, []);

  // Khi search thay đổi -> reset về trang 1
  useEffect(() => {
    setPagination((p) => ({ ...p, page: 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  useEffect(() => {
    fetchTeachers(pagination.page, pagination.limit, debouncedQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.limit, debouncedQ]);

  useEffect(() => {
    if (open) fetchPositions();
  }, [open]);

  const positionOptions = useMemo(
    () =>
      positions.map((p) => ({
        label: `${p.code} - ${p.name}`,
        value: p._id || p.id,
      })),
    [positions]
  );

  const degreeOptions = useMemo(
    () => DEGREE_LEVELS.map((x) => ({ label: x, value: x })),
    []
  );

  const columns = [
    { title: "Mã", dataIndex: "code", width: 140 },

    {
      title: "Giáo viên",
      width: 320,
      render: (_, r) => {
        const u = r?.user;
        const name = u?.name || "-";
        const email = u?.email || "";
        const phone = u?.phoneNumber || "";
        return (
          <div className="flex items-center gap-3">
            <Avatar src={u?.avatar || undefined} size={40}>
              {name?.[0]?.toUpperCase?.()}
            </Avatar>

            <div className="min-w-0">
              <div className="font-semibold leading-5 truncate">{name}</div>
              <div className="text-xs truncate text-zinc-500">{email}</div>
              <div className="text-xs truncate text-zinc-500">{phone}</div>
            </div>
          </div>
        );
      },
    },

    {
      title: "Trình độ (cao nhất)",
      width: 260,
      render: (_, r) => {
        const hd = r?.highestDegree;
        return (
          <div className="leading-5">
            <div>
              <span className="text-zinc-500">Bậc:</span>{" "}
              <span className="font-medium">{hd?.type || "-"}</span>
            </div>
            <div className="text-zinc-500">
              Chuyên ngành:{" "}
              <span className="text-zinc-700">{hd?.major || "-"}</span>
            </div>
          </div>
        );
      },
    },

    {
      title: "Bộ môn",
      width: 120,
      render: () => <span className="text-zinc-400">N/A</span>,
    },

    {
      title: "TT Công tác",
      width: 180,
      render: (_, r) => {
        const first = (r.teacherPositions || [])[0];
        return first?.name || "-";
      },
    },

    {
      title: "Địa chỉ",
      width: 160,
      render: (_, r) => r?.user?.address || "-",
    },

    {
      title: "Trạng thái",
      width: 140,
      render: (_, r) =>
        r.isActive ? (
          <Tag className="tm-pill" color="green">
            Đang công tác
          </Tag>
        ) : (
          <Tag className="tm-pill">Ngừng</Tag>
        ),
    },

    {
      title: "Hành động",
      width: 130,
      render: (_, r) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => message.info(`Chi tiết: ${r?.user?.name || r.code}`)}
        >
          Chi tiết
        </Button>
      ),
    },
  ];

  async function onCreate(values) {
    try {
      const payload = {
        name: values.name?.trim(),
        email: values.email?.trim(),
        phoneNumber: values.phoneNumber || "",
        address: values.address || "",
        identificationCardNumber: values.identificationCardNumber || "",
        dob: values.dob ? values.dob.toISOString() : null,
        teacherPositionsId: values.teacherPositionsId || [],
        degrees: (values.degrees || []).map((d) => ({
          type: d.type,
          school: d.school || "",
          major: d.major || "",
          // lấy năm từ DatePicker picker="year"
          year: d.year ? d.year.year() : null,
          isGraduated: d.isGraduated ?? true,
        })),
      };

      await teacherApi.create(payload);

      message.success("Tạo giáo viên thành công");
      setOpen(false);
      form.resetFields();
      setQ(""); // reset search
      fetchTeachers(1, pagination.limit, "");
      setPagination((p) => ({ ...p, page: 1 }));
    } catch (e) {
      message.error(e?.response?.data?.message || "Tạo giáo viên thất bại");
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold">Danh sách giáo viên</div>

        <div className="flex items-center gap-2">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm kiếm thông tin"
            allowClear
            prefix={<SearchOutlined />}
            className="w-[260px]"
          />

          <Button
            icon={<ReloadOutlined />}
            onClick={() =>
              fetchTeachers(pagination.page, pagination.limit, debouncedQ)
            }
          >
            Tải lại
          </Button>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setOpen(true)}
          >
            Tạo mới
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="p-3 bg-white rounded-2xl">
        <Table
          rowKey={(r) => r.id}
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={false}
          scroll={{ x: 1200 }}
        />

        <div className="flex justify-end mt-4">
          <Pagination
            current={pagination.page}
            pageSize={pagination.limit}
            total={pagination.totalItems}
            showSizeChanger
            pageSizeOptions={[5, 10, 20, 50]}
            onChange={(page, pageSize) => {
              setPagination((p) => ({ ...p, page, limit: pageSize }));
            }}
          />
        </div>
      </div>

      {/* Drawer create */}
      <Drawer
        title="Tạo thông tin giáo viên"
        open={open}
        onClose={() => setOpen(false)}
        width={980}
        destroyOnClose
        bodyStyle={{ padding: 24 }}
      >
        <div className="flex flex-col gap-10">
          {/* Cột trái: Avatar + Upload (chỉ UI) */}
          <div className="w-[240px] shrink-0 self-center">
            <div className="flex flex-col items-center gap-4">
              <Avatar size={160} src={reactLogo}>
                {/* Chỉ placeholder */}
              </Avatar>

              <Upload
                disabled
                showUploadList={false}
                beforeUpload={() => false}
              >
                <div className="w-[160px] h-[140px] border border-dashed rounded-xl flex flex-col items-center justify-center gap-2 text-zinc-500 cursor-not-allowed">
                  <UploadOutlined style={{ fontSize: 22 }} />
                  <div className="text-xs leading-4 text-center">
                    <div className="font-medium">Upload file</div>
                    <div>Chọn ảnh</div>
                  </div>
                </div>
              </Upload>
            </div>
          </div>

          {/* Cột phải: Form */}
          <div className="flex-1 min-w-0">
            <Form form={form} layout="vertical" onFinish={onCreate}>
              {/* ===== Thông tin cá nhân ===== */}
              <div className="tm-section">
                <div className="tm-section__title">
                  <span>Thông tin cá nhân</span>
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                  <Form.Item
                    label="Họ và tên"
                    name="name"
                    rules={[
                      { required: true, message: "Vui lòng nhập họ và tên" },
                    ]}
                    required
                  >
                    <Input placeholder="VD: Nguyễn Văn A" />
                  </Form.Item>

                  <Form.Item
                    label="Ngày sinh"
                    name="dob"
                    rules={[
                      { required: true, message: "Vui lòng chọn ngày sinh" },
                    ]}
                    required
                  >
                    <DatePicker
                      className="w-full"
                      format="DD/MM/YYYY"
                      placeholder="Chọn ngày sinh"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Số điện thoại"
                    name="phoneNumber"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập số điện thoại",
                      },
                    ]}
                    required
                  >
                    <Input placeholder="Nhập số điện thoại" />
                  </Form.Item>

                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: "Vui lòng nhập email" },
                      { type: "email", message: "Email không hợp lệ" },
                    ]}
                    required
                  >
                    <Input placeholder="example@school.edu.vn" />
                  </Form.Item>

                  <Form.Item
                    label="Số CCCD"
                    name="identificationCardNumber"
                    rules={[{ required: true, message: "Vui lòng nhập CCCD" }]}
                    required
                  >
                    <Input placeholder="Nhập số CCCD" />
                  </Form.Item>

                  <Form.Item
                    label="Địa chỉ"
                    name="address"
                    rules={[
                      { required: true, message: "Vui lòng nhập địa chỉ" },
                    ]}
                    required
                  >
                    <Input placeholder="Địa chỉ thường trú" />
                  </Form.Item>
                </div>
              </div>

              {/* ===== Thông tin công tác ===== */}
              <div className="mt-8 tm-section">
                <div className="tm-section__title">
                  <span>Thông tin công tác</span>
                </div>

                <Form.Item
                  label="Vị trí công tác"
                  name="teacherPositionsId"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn vị trí công tác",
                    },
                  ]}
                  required
                >
                  <Select
                    mode="multiple"
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    loading={positionsLoading}
                    notFoundContent={
                      positionsLoading ? "Đang tải..." : "Không có dữ liệu"
                    }
                    placeholder="Chọn các vị trí công tác"
                    options={positionOptions}
                  />
                </Form.Item>
              </div>

              {/* ===== Học vị ===== */}
              {/* ===== Học vị ===== */}
              <div className="mt-8 tm-section">
                <Form.List name="degrees">
                  {(fields, { add, remove }) => (
                    <>
                      {/* Title row: chỉ title + nút Thêm */}
                      <div className="tm-section__title tm-section__title--row">
                        <span>Học vị</span>
                      </div>
                      <Button
                        className=""
                        type="default"
                        size="small"
                        onClick={() =>
                          add({
                            type: undefined,
                            school: "",
                            major: "",
                            isGraduated: true,
                            year: null,
                          })
                        }
                      >
                        Thêm
                      </Button>

                      {/* Bảng */}
                      <div className="mt-3 overflow-hidden border rounded-xl">
                        <div className="grid grid-cols-[180px_1fr_1fr_160px_160px_44px] bg-violet-50 px-3 py-2 text-sm font-semibold">
                          <div>Bậc</div>
                          <div>Trường</div>
                          <div>Chuyên ngành</div>
                          <div>Trạng thái</div>
                          <div>Tốt nghiệp</div>
                          <div></div>
                        </div>

                        <div className="divide-y">
                          {fields.length === 0 ? (
                            <div className="py-10 text-center text-zinc-400">
                              Trống
                            </div>
                          ) : (
                            fields.map(({ key, name, ...rest }) => (
                              <div
                                key={key}
                                className="grid grid-cols-[180px_1fr_1fr_160px_160px_44px] gap-3 px-3 py-3 items-center"
                              >
                                <Form.Item
                                  {...rest}
                                  name={[name, "type"]}
                                  className="!mb-0"
                                  rules={[
                                    { required: true, message: "Chọn bậc" },
                                  ]}
                                >
                                  <Select
                                    placeholder="Chọn bậc"
                                    options={degreeOptions}
                                  />
                                </Form.Item>

                                <Form.Item
                                  {...rest}
                                  name={[name, "school"]}
                                  className="!mb-0"
                                >
                                  <Input placeholder="Nhập trường" />
                                </Form.Item>

                                <Form.Item
                                  {...rest}
                                  name={[name, "major"]}
                                  className="!mb-0"
                                >
                                  <Input placeholder="Nhập chuyên ngành" />
                                </Form.Item>

                                <Form.Item
                                  {...rest}
                                  name={[name, "isGraduated"]}
                                  valuePropName="checked"
                                  className="!mb-0"
                                  initialValue={true}
                                >
                                  <Checkbox>Hoàn thành</Checkbox>
                                </Form.Item>

                                <Form.Item
                                  {...rest}
                                  name={[name, "year"]}
                                  className="!mb-0"
                                >
                                  <DatePicker
                                    picker="year"
                                    className="w-full"
                                    placeholder="Năm"
                                  />
                                </Form.Item>

                                <Button
                                  danger
                                  type="text"
                                  onClick={() => remove(name)}
                                  title="Xoá dòng"
                                >
                                  ✕
                                </Button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </Form.List>
              </div>

              {/* Nút lưu góc phải dưới */}
              <div className="flex justify-end mt-8">
                <Button type="primary" htmlType="submit">
                  Lưu
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
