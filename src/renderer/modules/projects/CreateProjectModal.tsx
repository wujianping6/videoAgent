/**
 * 创建项目对话框
 */

import React, { useState } from 'react';
import { Modal, Form, Input, message } from 'antd';
import { useProjectStore } from '../../store';

interface CreateProjectModalProps {
  visible: boolean;
  onClose: () => void;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ visible, onClose }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const { addProject } = useProjectStore();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (window.electronAPI) {
        const response = await window.electronAPI.createProject({
          name: values.name,
          description: values.description,
        });

        addProject(response.project);
        message.success(`项目「${response.project.name}」创建成功！`);
        form.resetFields();
        onClose();
      }
    } catch (error) {
      if (error instanceof Error) {
        message.error(`创建项目失败: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title="创建新项目"
      open={visible}
      onOk={handleSubmit}
      onCancel={handleCancel}
      confirmLoading={loading}
      okText="创建"
      cancelText="取消"
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        style={{ marginTop: 24 }}
      >
        <Form.Item
          name="name"
          label="项目名称"
          rules={[
            { required: true, message: '请输入项目名称' },
            { max: 100, message: '项目名称不能超过 100 个字符' },
          ]}
        >
          <Input placeholder="例如：都市爱情短剧" />
        </Form.Item>

        <Form.Item
          name="description"
          label="项目描述"
          rules={[{ max: 500, message: '项目描述不能超过 500 个字符' }]}
        >
          <Input.TextArea
            rows={4}
            placeholder="简要描述项目内容、风格、目标等..."
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CreateProjectModal;
