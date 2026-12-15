<template>
  <div class="side-bar">
    <div class="bar-top">
      <span class="title">{{ $t('catalog.title') }}</span>
      <el-select v-model="viewType" @change="handleViewChange" size="small">
        <el-option
          v-for="item in options"
          :key="item.value"
          :label="$t(item.labelKey)"
          :value="item.value">
        </el-option>
      </el-select>
    </div>
    <div class="bar-body">
      <!--
        1. 绑定 :data。
        2. node-key 必须设置。
      -->
      <el-tree
        :data="treeData"
        :props="defaultProps"
        show-checkbox
        node-key="id"
        :default-expanded-keys="['eu_overview']"
        @check="handleCheck"
        @node-click="handleNodeClick"
        ref="tree">
        <!-- 自定义内容：渲染图层颜色小圆点；名称用 $t 渲染，切换语言即时生效 -->
        <span class="custom-tree-node" slot-scope="{ data }">
          <i v-if="data.type === 'layer'" class="dot" :style="{ backgroundColor: data.color }"></i>
          <span>{{ nodeLabel(data) }}</span>
        </span>
      </el-tree>
    </div>
  </div>
</template>

<script>
import { PROJECTS_TREE, THEMES } from '@/public/data/sidebardata.js';

export default {
  data() {
    return {
      viewType: 'project', // 默认按项目展示
      options: [
        { value: 'project', labelKey: 'catalog.byProject' },
        { value: 'theme', labelKey: 'catalog.byTheme' }
      ],
      defaultProps: {
        children: 'children',
        label: 'id'
      },
      treeData: [],
      rawProjectData: PROJECTS_TREE
    };
  },
  mounted() {
    this.initData();
  },
  methods: {
    initData() {
      this.treeData = JSON.parse(JSON.stringify(this.rawProjectData));
    },
    // 节点名称：专题视图下图层名前加项目名
    nodeLabel(data) {
      const label = this.$t(data.labelKey);
      return data.projectKey ? `${this.$t(data.projectKey)} – ${label}` : label;
    },
    handleViewChange(val) {
      if (val === 'project') {
        this.treeData = JSON.parse(JSON.stringify(this.rawProjectData));
      } else {
        this.treeData = this.rebuildByThematic();
      }
    },
    rebuildByThematic() {
      const thematicMap = {};
      THEMES.forEach(theme => { thematicMap[theme] = []; });

      this.rawProjectData.forEach(project => {
        project.children.forEach(layer => {
          if (thematicMap[layer.theme]) {
            thematicMap[layer.theme].push({ ...layer, projectKey: project.labelKey });
          }
        });
      });

      return THEMES.filter(theme => thematicMap[theme].length).map(theme => ({
        id: `group_${theme}`,
        labelKey: `catalog.themes.${theme}`,
        type: 'theme',
        children: thematicMap[theme]
      }));
    },

    // 点击项目节点：地图定位到该研究区
    handleNodeClick(data) {
      if (data.type === 'project' && data.view) {
        this.$emit('focus-view', data.view);
      }
    },

    //侧边栏数据上图
    handleCheck(currentData, checkedStatus) {
          // 1. 获取当前节点的操作状态
          const isChecked = checkedStatus.checkedKeys.includes(currentData.id);

          // 2. 情况 A：点击的是具体的“图层”
          if (currentData.type === 'layer') {
            this.$emit('layer-toggle', {
              id: currentData.id,
              visible: isChecked,
              data: currentData
            });
          }
          // 3. 情况 B：点击的是“项目”或“专题”父节点（实现全选/取消全选）
          else if (currentData.children) {
            currentData.children.forEach(layer => {
              this.$emit('layer-toggle', {
                id: layer.id,
                visible: isChecked,
                data: layer
              });
            });
          }

          // 更新选中的 ID 列表（可选）
          const { checkedNodes } = checkedStatus;
          const selectedLayerIds = checkedNodes.filter(n => n.type === 'layer').map(l => l.id);
          this.$emit('update-layers', selectedLayerIds);
    }


  }
};
</script>

<style scoped>
.side-bar {
  height: calc(100% - 68px);
  background: #FFF;
  padding: 14px 16px 11px;
  width: 308px;
  box-shadow: 2px 0 8px rgba(0,0,0,0.05);
  overflow-y: auto;
  box-sizing: border-box;
}

/* 调整后的顶部栏布局 */
.side-bar .bar-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  border-bottom: 1px solid #EEEEEE;
  padding-bottom: 12px;
}

.side-bar .bar-top .title {
  font-family: SourceHanSansCN, sans-serif;
  font-weight: 600;
  font-size: 18px;
  color: #000000;
  white-space: nowrap; /* 防止标题换行 */
}

/* 下拉框样式定制，匹配截图 image_2fd0c6.png */
.side-bar .bar-top /deep/ .el-input__inner {
  width: 130px;
  height: 32px;
  line-height: 32px;
  background: #F9F9F9;
  border-radius: 6px;
  border: 1px solid #CCCCCC;
  font-size: 14px;
  color: #333333;
  padding: 0 10px;
}

.side-bar .bar-top /deep/ .el-input__icon {
  line-height: 32px;
}

.bar-body {
  margin-top: 8px;
}

.custom-tree-node {
  display: flex;
  align-items: center;
  font-size: 15px;
  /* 译文较长时允许换行 */
  white-space: normal;
  line-height: 1.3;
  padding: 6px 0;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 10px;
  display: inline-block;
  flex-shrink: 0;
}

/* 树节点样式微调 */
/deep/ .el-tree-node__content {
  height: auto;
  min-height: 38px;
}
/deep/ .el-tree-node__label {
  color: #181818;
  font-weight: 500;
}
/deep/ .el-checkbox__input.is-checked .el-checkbox__inner {
  background-color: #181818;
  border-color: #181818;
}
</style>