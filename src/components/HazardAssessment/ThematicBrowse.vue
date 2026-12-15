<template>
    <div>
        <!-- <div class="view-list" v-show="listShow">
            <div style="margin: 12px 16px">
                <div class="header">
                    <span>批量查看列表（6）</span>
                    <el-button>查看</el-button>
                </div>
                <div class="items">
                    <span>探槽</span>
                    <div class="item">
                        <span class="number">1</span>
                        <span>探槽编号： #010Ab</span>
                    </div>
                    <div class="item">
                        <span class="number">2</span>
                        <span>探槽编号： #010Ab</span>
                    </div>
                </div>
                <div class="items">
                    <span>钻探·钻孔</span>
                    <div class="item">
                        <span class="number">3</span>
                        <span>钻孔编号： #010Ab</span>
                    </div>
                    <div class="item">
                        <span class="number">4</span>
                        <span>钻孔编号： #010Ab</span>
                    </div>
                    <div class="item">
                        <span class="number">5</span>
                        <span>钻孔编号： #010Ab</span>
                    </div>
                    <div class="item">
                        <span class="number">6</span>
                        <span>钻孔编号： #010Ab</span>
                    </div>
                </div>
                <el-divider></el-divider>
                <div class="items-bottom">
                    <span>清空列表</span>
                </div>
            </div>
        </div> -->
        <div class="view-list" v-if="listShow">
            <div style="margin: 12px 16px">
                <div class="header">
                    <span>{{ $t('thematic.batchList') }}（{{ batchCount }}）</span>
                    <el-button>{{ $t('common.view') }}</el-button>
                </div>
            </div>
            <div v-for="(category, categoryName) in dataList" :key="categoryName">
                <h2>{{ categoryName }}</h2>
                <div class="items">
                    <div class="item" v-for="(item, index) in category" :key="index">
                        <img src="@/assets/icon/清空列表@2x.png"></img>
                        <span>{{ item }}</span>
                    </div>
                </div>
            </div>
            <!-- <div class="items">
                <span>探槽</span>
                <div class="item" v-for="(item, index) in items" :key="index">
                    <img src="@/assets/icon/清空列表@2x.png"></img>
                    <span class="number">{{ index }}</span>
                    <span>探槽编号：{{ item.tcbh }}</span>
                </div>
            </div> -->
        </div>
        <SmallPicker v-if="picker1 == 1"></SmallPicker>
        <!-- <div>
            <HeaderMenu></HeaderMenu>
        </div> -->
        <div class="container">
            <div class="left">
                <span>{{ $t('thematic.selectTheme') }}</span>
                <div>
                    <el-tree
                        :props="props"
                        :data="treeData"
                        @node-click="handleNodeClick"
                        ref="tree"
                        :node-key="nodeKey"
                        >
                    </el-tree>
                </div>
                <!-- <el-collapse>
                </el-collapse> -->
            </div>
            <div class="right">
                <div class="right-top">
                    <div class="top-group">
                        <div class='top-group-right'>
                            <div class="search-group">
                                <img 
                                src="@/assets/icon/查询@2x.png"
                                style="width: 18px;height: 18px;margin-left: 16px"
                                ></img>
                                <el-input v-model="searchKeyword" :placeholder="$t('thematic.searchPlaceholder')"></el-input>
                                <el-divider direction="vertical"></el-divider>
                                <el-button type="text" @click="handleSearch(searchKeyword)">{{ $t('common.search') }}</el-button>
                            </div>
                            <el-select v-model="value" :placeholder="$t('common.select')">
                                <el-option
                                    v-for="item in options"
                                    :key="item.value"
                                    :label="$t(item.labelKey)"
                                    :value="item.value">
                                </el-option>
                            </el-select>
                            <!-- <el-dropdown>
                                <el-button>
                                    全部项目类型<i class="el-icon-arrow-down el-icon--right"></i>
                                </el-button>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item>类型1</el-dropdown-item>
                                    <el-dropdown-item>类型2</el-dropdown-item>
                                    <el-dropdown-item>类型3</el-dropdown-item>
                                    <el-dropdown-item>类型4</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown> -->
                            <el-button class="advanced-search" @click="openDialog">
                                <div style="display: flex;align-items: center;">
                                    <img src="@/assets/icon/高级检索@2x.png"
                                        style="height: 18px;width: 18px;margin-right:2px">
                                    </img>
                                    <span>{{ $t('search.advanced') }}</span>
                                </div>
                            </el-button>    
                        </div>
                        <div class="top-group-left">
                            <el-button @click="showList">
                                <div style="display: flex;align-items: center;margin: 0 auto">
                                    <img src="@/assets/icon/批量位置查看@2x.png"
                                        style="height: 18px;width: 18px;margin-right:8px"
                                    ></img>
                                    <span>{{ $t('thematic.batchList') }}</span>
                                </div>
                            </el-button>
                        </div>
                    </div>
                </div>
                <div class="right-body">
                    <div class="table-list">
                        <el-table border :data="searchData" style="width:100%" :header-cell-style="{ backgroundColor: '#D9E2ED', color: '#000000', height: '40px' }">
                            <el-table-column width="50" :label="$t('table.index')" type="index"></el-table-column>
                            <el-table-column width="120"  :label="$t('table.indexSheetId')" prop="bh"></el-table-column>
                            <el-table-column width="80"  :label="$t('search.sensor')" prop="cgq"></el-table-column>
                            <el-table-column width="80"  :label="$t('search.acquisitionDate')" prop="sx"></el-table-column>
                            <el-table-column width="80"  :label="$t('table.imageName')" prop="yxmc"></el-table-column>
                            <el-table-column width="80"  :label="$t('search.dataFormat')" prop="sjgs"></el-table-column>
                            <el-table-column width="120"  :label="$t('search.bands')" prop="bdxx"></el-table-column>
                            <el-table-column width="120"  :label="$t('table.processing')" prop="clgc"></el-table-column>
                            <el-table-column width="150"  :label="$t('search.projectName')" prop="xmmc"></el-table-column>
                            <el-table-column width="100"  :label="$t('search.projectId')" prop="xmbh"></el-table-column>
                            <el-table-column width="160"  :label="$t('search.institution')" prop="tjdw"></el-table-column>
                            <el-table-column width="160"  :label="$t('table.projectType')" prop="xmlx"></el-table-column>
                            <el-table-column :label="$t('table.actions')">
                                <template slot-scope="scope">
                                    <div style="display: flex">
                                        <div class="cell-inside">
                                            <img 
                                            src="@/assets/icon/添加查看@2x.png"
                                            style="height:20px;width:20px;margin-right:4px"
                                            ></img>
                                            <el-button 
                                            @click="handleAddview(scope.row)" 
                                            type="text"
                                            >
                                            {{ $t('table.addToList') }}
                                            </el-button>
                                        </div>
                                        <div class="cell-inside" style="margin-left: 16px">
                                            <img 
                                            src="@/assets/icon/查看位置@2x.png"
                                            style="width:20px;height:20px;margin-right:4px"
                                            ></img>
                                            <el-button 
                                            @click="handleAddview(scope.row)" 
                                            type="text"
                                            >
                                            {{ $t('table.showLocation') }}
                                            </el-button>
                                        </div>
                                    </div>
                                </template>
                            </el-table-column>
                        </el-table>
                    </div>
                </div>
                <div class="right-bottom">
                    <div class="total-tip">
                        {{ $t('thematic.totalRecords', { n: total, category: categoryLabel }) }}
                    </div>
                    <pagination :currentPage="current" :total="total"></pagination>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
// import HeaderMenu from "./HeaderMenu.vue"
import { mapActions, mapGetters } from "vuex"
import SmallPicker from "./SmallPicker.vue"
import pagination from "./pagination.vue"

export default{
    components: { SmallPicker, pagination},
    data(){
        return{
            current: 1,
            pageSize: 16,
            total: null,
            searchKeyword: '',    //用户输入的搜索关键词
            nodeKey: 'id', // 设置节点标识键为 'id'
            categoryName: '',
            dataList: {},    //批量查看列表的数据
            listShow: false,    //批量查看列表
            // 项目类型筛选（labelKey 为 i18n key）
            options: [
                { value: 'all', labelKey: 'filters.allProjectTypes' },
                { value: 'type1', labelKey: 'filters.type1' },
                { value: 'type2', labelKey: 'filters.type2' },
                { value: 'type3', labelKey: 'filters.type3' },
                { value: 'type4', labelKey: 'filters.type4' }
            ],
            value: 'all',
            // 专题分类（侧边栏），labelKey 为 i18n key
            categories: [
                { id: 'remoteSensing' },
                { id: 'seismoGeology', sub: true },
                { id: 'microGeomorphology' },
                { id: 'trench' },
                { id: 'drilling', sub: true },
                { id: 'samples' },
                { id: 'geophysics', sub: true },
                { id: 'geochemistry', sub: true },
                { id: 'volcano' },
                { id: 'rawData' }
            ],
            props: {
                children: 'children',
                label: 'label'
            },
            // table数据
            searchData: [],    //存储搜索结果
            activeKeyword: ''  //当前搜索关键词
        }
    },
    computed: {
        ...mapGetters({
            picker1: "picker/picker1"
        }),
        // 专题树：名称随语言切换
        treeData() {
            return this.categories.map(c => {
                const label = this.$t(`thematic.categories.${c.id}`)
                const node = { id: c.id, label }
                if (c.sub) {
                    node.children = [{ id: `${c.id}_1`, label: `${label} 1-1`,
                        children: [{ id: `${c.id}_1_1`, label: `${label} 1-1-1` }] }]
                }
                return node
            })
        },
        // 示例表格数据（演示用），文字随语言切换
        tableData() {
            const sample = this.$t('thematic.sample')
            return [1, 2, 3, 4].map(i => ({
                bh: `#010Ab0h0${i}`,
                cgq: sample,
                sx: sample,
                yxmc: sample,
                sjgs: sample,
                bdxx: this.$t('thematic.sampleBands'),
                clgc: this.$t('thematic.sampleProcessing'),
                xmmc: this.$t('thematic.sampleProject'),
                xmbh: '-',
                tjdw: this.$t('thematic.sampleInstitution'),
                xmlx: this.$t('thematic.sampleProjectType')
            }))
        },
        categoryLabel() {
            const node = this.treeData.find(n => n.id === this.categoryName)
            return node ? node.label : ''
        },
        batchCount() {
            return Object.values(this.dataList).reduce((sum, arr) => sum + arr.length, 0)
        }
    },
    watch: {
        // 切换语言后按当前关键词重新生成表格
        '$i18n.locale'() {
            this.handleSearch(this.activeKeyword)
        }
    },
    mounted() {
        this.searchData = this.tableData
        this.total = this.searchData.length;
        const tree = this.$refs.tree;
        this.$nextTick(() => {
        const firstNode = tree.root.childNodes[0];
        if (firstNode) {
            tree.setCurrentKey(firstNode.data.id); // 使用节点标识键调用 setCurrentKey 方法
            tree.$emit('node-click', firstNode);
        }
        });
    },
    methods:{
        ...mapActions({
            changepicker1: "picker/changepicker1"
        }),
        openDialog(){
            this.changepicker1(1)
            console.log(this.picker1)
        },
        // 显示查看列表
        showList(){
            this.listShow = !this.listShow
            console.log(this.dataList)
        },
        // 添加查看
        handleAddview(row){
            let foundMatch = false;
            let categoryName = this.categoryName
            if(!this.dataList[categoryName]) {
                this.$set(this.dataList, categoryName, []);
            }
            this.dataList[categoryName].forEach( item =>{
                if(item == row.bh){
                    foundMatch = true;
                }
            })
            if (!foundMatch) {
                this.dataList[categoryName].push(row.bh);
            }
            console.log("data", this.dataList)
        },
        handleNodeClick(data){
            // mounted 中传入的是树节点（Node），点击时传入的是节点数据
            this.categoryName = (data.data || data).id
            console.log(data)
        },
        //搜索逻辑
        handleSearch(keyword){
            this.activeKeyword = keyword
            this.current = 1
            this.searchData = []
            this.searchData = this.tableData.filter(item => {
            for (const key in item) {
                if (item[key].toString().includes(keyword)) {
                    return true; // 返回true表示包含关键词，保留该数据
                }
            }
                return false; // 返回false表示不包含关键词，过滤掉该数据
            });   
            this.total = this.searchData.length
            console.log(this.searchData)
        },
        // 分页
        paginationRequestPage(page) {
            this.current = page
            // this.getUserData()
        },
    }
}
</script>
<style scoped>
.container{
    height: calc(100% - 86px);
    width: calc(100% - 36px);
    display: flex;
    /* background: #F9F9F9; */
    /* margin-top: 18px; */
    margin: 18px 18px 0
}
.left{
    height: 100%;
    width: 233px;
    padding: 16px;
    height: 500px;
    background: #FFFFFF;
    border-radius: 6px;

}
.left span{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #777777;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.left /deep/.el-tree{
    margin-top: 8px
}
.left /deep/.el-tree-node__content {
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px!important;
    color: #303030;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    height: 40px;
    margin: 8px 0;
    border-radius: 6px
}
.left /deep/.el-tree-node__label{
    font-size: 16px
}
/* .left /deep/.el-tree-node__content:active{
    width: 210px;
    height: 36px;
    background: #ECF6FF;
    border-radius: 6px;
} */
/* .left /deep/.is-current{
    width: 210px;
    height: 36px;
    background: #ECF6FF;
    border-radius: 6px;
} */
.right{
    width: calc(100% - 249px);
    margin-left: 16px;
    /* margin-right: 10px */
}
.top-group{
    display: flex;
    justify-content: space-between
}
.top-group-right{
    display: flex
}
.top-group-right /deep/.el-input__inner{
    background: #EEEEEE!important;
    border-radius: 6px;
    border: none;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #ABABAB;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.top-group-right .search-group{
    display: flex;
    width: 450px;
    height: 40px;
    background: #EEEEEE;
    border-radius: 6px;
    align-items: center;
}
.top-group-right .advanced-search{
    /* 宽度随译文自适应 */
    min-width: 124px;
    padding: 0 14px;
    height: 40px;
    background: #EEEEEE;
    border-radius: 6px;
    border: none;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #181818;
    font-style: normal;
}
.top-group-right .search-group .el-button{
    padding: 0 15px 0 8px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #181818;
    letter-spacing: 1px;
    font-style: normal;
}
.top-group-left /deep/.el-button{
    width: 172px;
    height: 40px;
    background: #FFFFFF;
    border-radius: 6px;
    border: 1px solid #E3E3E3;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #1F60A7;
    font-style: normal;
}
/* .el-dropdown .el-button{
    margin: 0 20px;
    width: 200px;
    height: 40px;
    background: #EEEEEE;
    border-radius: 6px;
    border: none;
    text-align: left;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #181818;
    font-style: normal;
} */
.top-group-right .el-select /deep/.el-input__inner {
    font-size: 16px;
    color: #181818;
}
.el-select{
    margin: 0 20px
}
.table-list{
    height: 742px
    /* height: 100%; */
    /* border: 1px solid #FFF; */
}
/deep/.el-table .el-table__cell:first-child .cell {
    padding-left: 0px;
}
/deep/.el-table .cell {
    border: 1px solid #EDEDED;
}
.right .el-table /deep/tr{
    height: 40px;
    background: none;
    border: 1px solid #EDEDED;
}
.right-body{
    margin-top: 16px;
    height: calc(100% - 100px);
}
.right .right-body .table-list .cell-inside{
    display: flex;
    align-items:center;
}
.right .right-body .table-list .cell-inside .el-button{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.el-table{
    height: 100%;
    background: #F9F9F9;
}
.table-list {
    /* width: 100%;
    height: 100%; */
    /* height: calc(100%) */
    height: 742px
}
.table-list /deep/ .el-table td.el-table__cell,
.table-list /deep/.el-table th.el-table__cell.is-leaf {
    /* border: none; */
    border: 1px solid #EDEDED;
}
.table-list /deep/ .el-table th.el-table__cell > .cell {
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}
.table-list /deep/ td,
.table-list /deep/ th {
    height: 40px;
    padding: 0;
    border: none;
    text-align: center;
}
.table-list /deep/ .cell {
    padding: 0;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    overflow: visible;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.table-list /deep/ .el-table {
    height: calc(100%);
    border: none;
    background: #F9F9F9;
    overflow-x: auto;
}
.table-list /deep/ .el-table .el-table__body-wrapper{
    height: calc(100% - 40px);
    background: #F9F9F9;
    overflow-y: auto;
    /* overflow-y: none */
}
.view-list{
    position: absolute;
    right: 27px;
    top: 140px;
    z-index: 10;
    width: 340px;
    height: 402px;
    background: #FFFFFF;
    box-shadow: 0px 2px 4px 0px rgba(0,0,0,0.16);
    border-radius: 6px;
}
.view-list .header{
    display: flex;
    justify-content: space-between;
    margin-bottom: 19px

}
.view-list .header .el-button{
    display: flex;
    align-items: center;
    width: 71px;
    height: 28px;
    background: #0054A0;
    border-radius: 6px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 14px;
    color: #FFFFFF;
    /* line-height: 20px; */
    font-style: normal;
    
}
.view-list .header span{
    width: 155px;
    height: 25px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 18px;
    color: #000000;
    line-height: 25px;
    text-align: left;
    font-style: normal;
}
.view-list .item{
    margin: 15px 7px
}
.view-list .number{
    margin-right: 15px!important
}
.view-list .items span{
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: #777777;
    line-height: 22px;
    text-align: left;
    font-style: normal;
}
.view-list .items .item span{
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: #000000;
    line-height: 22px;
    text-align: left;
    font-style: normal;
    margin: 14px 0
}
.el-divider--horizontal {
    margin: 12px 0;
}
.view-list .items-bottom span{
    margin-left: 5px
}
.total-tip{
    position: absolute;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 14px;
    color: #777777;
    line-height: 20px;
    text-align: left;
    font-style: normal;
}
.right-bottom{
    position: absolute;
    width: calc(100% - 269px);
    display: flex;
    align-items: center;
    bottom: 0;
    background: #F9F9F9
    /* height: 86px */
}
</style>

