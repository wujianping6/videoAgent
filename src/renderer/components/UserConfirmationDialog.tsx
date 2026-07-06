/**
 * 用户确认对话框组件
 * 用于工作流推进前的用户确认
 */

import React from 'react';
import { Modal, Space, Progress, Tag, Descriptions, Alert, List } from 'antd';
import {
  CheckCircleOutlined,
  WarningOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';

interface ConfirmationData {
  projectId: string;
  currentStep: string;
  nextStep: string;
  reason: string;
  aiConfidence: number;
  canProceed: boolean;
  suggestions?: string[];
  missingItems?: string[];
}

interface UserConfirmationDialogProps {
  visible: boolean;
  data: ConfirmationData | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const UserConfirmationDialog: React.FC<UserConfirmationDialogProps> = ({
  visible,
  data,
  onConfirm,
  onCancel,
}) => {
  if (!data) return null;

  const stepNames: Record<string, string> = {
    'script-design': '剧本设计',
    'character-design': '角色设计',
    'scene-design': '场景设计',
    'prop-design': '道具设计',
    'storyboard-design': '分镜设计',
    'video-production': '视频制作',
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'success';
    if (confidence >= 0.6) return 'warning';
    return 'error';
  };

  const getConfidenceStatus = (confidence: number) => {
    if (confidence >= 0.8) return 'success';
    if (confidence >= 0.6) return 'normal';
    return 'exception';
  };

  return (
    <Modal
      title="工作流推进确认"
      open={visible}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="确认推进"
      cancelText="暂不推进"
      width={700}
      okButtonProps={{ disabled: !data.canProceed }}
    >
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 推进信息 */}
        <Descriptions bordered column={2}>
          <Descriptions.Item label="当前步骤" span={1}>
            <Tag color="blue">{stepNames[data.currentStep] || data.currentStep}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="目标步骤" span={1}>
            <Tag color="green">{stepNames[data.nextStep] || data.nextStep}</Tag>
          </Descriptions.Item>
        </Descriptions>

        {/* AI 评估结果 */}
        <div>
          <div style={{ marginBottom: 8, fontWeight: 500 }}>
            <InfoCircleOutlined style={{ marginRight: 8 }} />
            AI 评估结果
          </div>
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <div>
              <span style={{ marginRight: 8 }}>置信度：</span>
              <Progress
                percent={Math.round(data.aiConfidence * 100)}
                status={getConfidenceStatus(data.aiConfidence)}
                style={{ width: 200, display: 'inline-block' }}
              />
            </div>
            <div>
              <span style={{ marginRight: 8 }}>评估结论：</span>
              <Tag
                icon={data.canProceed ? <CheckCircleOutlined /> : <WarningOutlined />}
                color={getConfidenceColor(data.aiConfidence)}
              >
                {data.canProceed ? '可以推进' : '建议完善'}
              </Tag>
            </div>
          </Space>
        </div>

        {/* 评估原因 */}
        <div>
          <div style={{ marginBottom: 8, fontWeight: 500 }}>评估说明</div>
          <div style={{ padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
            {data.reason}
          </div>
        </div>

        {/* 改进建议 */}
        {data.suggestions && data.suggestions.length > 0 && (
          <div>
            <div style={{ marginBottom: 8, fontWeight: 500 }}>
              <InfoCircleOutlined style={{ marginRight: 8 }} />
              改进建议
            </div>
            <List
              size="small"
              dataSource={data.suggestions}
              renderItem={(item) => (
                <List.Item>
                  <span style={{ color: '#1890ff' }}>•</span>
                  <span style={{ marginLeft: 8 }}>{item}</span>
                </List.Item>
              )}
            />
          </div>
        )}

        {/* 缺失项 */}
        {data.missingItems && data.missingItems.length > 0 && (
          <div>
            <div style={{ marginBottom: 8, fontWeight: 500 }}>
              <WarningOutlined style={{ marginRight: 8, color: '#faad14' }} />
              缺失项
            </div>
            <List
              size="small"
              dataSource={data.missingItems}
              renderItem={(item) => (
                <List.Item>
                  <Tag color="warning">{item}</Tag>
                </List.Item>
              )}
            />
          </div>
        )}

        {/* 警告提示 */}
        {!data.canProceed && (
          <Alert
            message="建议完善当前步骤"
            description="AI 评估认为当前步骤尚未完全就绪，建议先完善相关内容再推进到下一步。你也可以选择忽略建议并继续推进。"
            type="warning"
            showIcon
          />
        )}

        {data.canProceed && data.aiConfidence >= 0.8 && (
          <Alert
            message="可以推进"
            description="AI 评估认为当前步骤已经满足推进条件，可以放心进入下一步。"
            type="success"
            showIcon
          />
        )}
      </Space>
    </Modal>
  );
};

export default UserConfirmationDialog;
