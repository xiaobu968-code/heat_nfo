import React from 'react';
import { Copy } from 'lucide-react';

const PYTHON_CODE = `import torch
import numpy as np
import matplotlib.pyplot as plt
import sys
import scipy.ndimage as ndimage
from torch.utils.data import DataLoader, Dataset

# --- 导入官方库组件 ---
from neuralop.models import FNO
from neuralop import Trainer
from neuralop import LpLoss, H1Loss
from neuralop.training import AdamW
from neuralop.data.transforms.data_processors import DefaultDataProcessor

# 设备选择
device = "cpu"
print(f"Running on device: {device}")


# ==========================================
# 1. 自定义数据生成 (适配官方格式)
# ==========================================
class HeatDataset(Dataset):
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __len__(self):
        return self.x.shape[0]

    def __getitem__(self, idx):
        # 官方 Trainer 期望返回一个字典
        return {'x': self.x[idx], 'y': self.y[idx]}


def create_heat_loaders(n_train, n_test, batch_size, resolution=64):
    """
    生成热传导模拟数据，并封装成 PyTorch DataLoader
    """
    print(f"Generating synthetic Heat Diffusion data ({resolution}x{resolution})...")

    total_samples = n_train + n_test

    # --- 数据生成逻辑 ---
    # 1. 初始化容器 [Batch, 1, Res, Res] -> 官方库习惯 Channel 在前
    input_data = np.zeros((total_samples, 1, resolution, resolution), dtype=np.float32)
    output_data = np.zeros((total_samples, 1, resolution, resolution), dtype=np.float32)

    # 2. 生成高斯热源
    for i in range(total_samples):
        num_sources = np.random.randint(3, 8)
        temp_field = np.zeros((resolution, resolution))
        for _ in range(num_sources):
            rx, ry = np.random.randint(0, resolution, 2)
            temp_field[rx, ry] += np.random.rand() * 5.0  # 随机强度

        # Input: 初始状态 (轻微模糊)
        input_data[i, 0] = ndimage.gaussian_filter(temp_field, sigma=2.0)
        # Output: 扩散后的状态 (严重模糊 -> 模拟热传导)
        output_data[i, 0] = ndimage.gaussian_filter(temp_field, sigma=4.0)

    # 3. 转为 Tensor
    x_tensor = torch.from_numpy(input_data)
    y_tensor = torch.from_numpy(output_data)

    # 4. 简单的归一化 (Mean=0, Std=1) -这对FNO非常重要
    mean_x, std_x = x_tensor.mean(), x_tensor.std()
    mean_y, std_y = y_tensor.mean(), y_tensor.std()

    x_tensor = (x_tensor - mean_x) / (std_x + 1e-6)
    y_tensor = (y_tensor - mean_y) / (std_y + 1e-6)

    print("Data Normalized.")

    # 5. 封装成 Dataset 和 DataLoader
    train_dataset = HeatDataset(x_tensor[:n_train], y_tensor[:n_train])
    test_dataset = HeatDataset(x_tensor[n_train:], y_tensor[n_train:])

    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False)

    # 为了适配官方代码结构，返回 test_loaders 字典
    test_loaders = {resolution: test_loader}

    return train_loader, test_loaders


# ==========================================
# 2. 主程序
# ==========================================
if __name__ == "__main__":

    # --- A. 准备数据 ---
    resolution = 64
    train_loader, test_loaders = create_heat_loaders(
        n_train=1000,
        n_test=200,
        batch_size=32,
        resolution=resolution
    )

    # 创建官方的数据处理器
    data_processor = DefaultDataProcessor(in_normalizer=None, out_normalizer=None)
    data_processor = data_processor.to(device)

    # --- B. 创建 FNO 模型 ---
    # 使用官方 neuralop.models.FNO
    model = FNO(
        n_modes=(16, 16),  # 保留的傅里叶模态
        in_channels=1,  # 输入只有温度值
        out_channels=1,  # 输出只有温度值
        hidden_channels=32,  # 隐藏层宽度
        projection_channel_ratio=2,
        positional_embedding='grid'
    )
    model = model.to(device)

    # 计算参数量
    n_params = sum(p.numel() for p in model.parameters())
    print(f"\\nOur model has {n_params} parameters.")

    # --- C. 优化器和调度器 ---
    optimizer = AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)

    # --- D. 损失函数 ---
    l2loss = LpLoss(d=2, p=2)
    h1loss = H1Loss(d=2)

    train_loss = h1loss  # 训练用 H1 Loss (包含导数信息，物理效果更好)
    eval_losses = {"h1": h1loss, "l2": l2loss}

    # --- E. 创建 Trainer ---
    print("\\nStarting Trainer...")
    trainer = Trainer(
        model=model,
        n_epochs=50,  # 训练 50 轮
        device=device,
        data_processor=data_processor,
        wandb_log=False,
        eval_interval=5,
        verbose=True
    )

    # --- F. 开始训练 ---
    trainer.train(
        train_loader=train_loader,
        test_loaders=test_loaders,
        optimizer=optimizer,
        scheduler=scheduler,
        regularizer=False,
        training_loss=train_loss,
        eval_losses=eval_losses,
    )

    # ==========================================
    # 3. 结果可视化
    # ==========================================
    print("\\nVisualizing predictions...")

    # 从测试集取数据
    test_loader = test_loaders[resolution]
    batch = next(iter(test_loader))  # 取一个 batch

    # 放到 GPU 并在模型前处理
    batch = data_processor.preprocess(batch, batched=True)

    x = batch['x']  # Input
    y = batch['y']  # Ground Truth

    # 预测
    model.eval()
    with torch.no_grad():
        out = model(x)
`;

export const CodeBlock: React.FC = () => {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
            <span className="text-slate-400 text-sm font-mono">fno_heat_training.py</span>
            <button className="text-slate-500 hover:text-slate-300">
                <Copy className="w-4 h-4" />
            </button>
        </div>
        <div className="overflow-x-auto">
            <pre className="p-4 text-sm font-mono text-emerald-400 bg-[#0d1117] leading-relaxed">
                {PYTHON_CODE}
            </pre>
        </div>
    </div>
  );
};

// Export the code string for use in AI analysis
export { PYTHON_CODE };
