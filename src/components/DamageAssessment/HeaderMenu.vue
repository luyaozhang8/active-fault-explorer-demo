<template>
    <div class="header">
        <div class="left">
            <!-- <img src=""></img> -->
            <img src="@/assets/logos/logo.png"></span>
            <span class="title">{{ $t('app.title') }}</span>
        </div>
        <div class="right">
            <div :class=" page1 == 1 ? 'menu chengeit' : 'menu'" @click="jumpTo(1)">
                <span class="text">{{ $t('damage.menu.results') }}</span>
            </div>
            <el-divider direction="vertical"></el-divider>
            <div :class=" page2 == 1 ? 'menu chengeit' : 'menu'" @click="jumpTo(2)">
                <span >{{ $t('damage.menu.batch') }}</span>
            </div>
            <el-divider direction="vertical"></el-divider>
            <div :class=" page3 == 1 ? 'menu chengeit' : 'menu'" @click="jumpTo(4)">
                <span >{{ $t('damage.menu.area') }}</span>
            </div>
            <el-divider direction="verical"></el-divider>
            <div class="menu" @click="jumpTo(3)" style="display: flex;align-items:center;">
                <img src="@/assets/img/系统导航.png" alt="">
                <span>{{ $t('header.home') }}</span>
            </div>
            <el-divider direction="verical"></el-divider>
            <!-- 语言切换 -->
            <LangSwitch class="lang"></LangSwitch>
            <el-divider direction="vertical"></el-divider>
            <div class="user">
                <img src="@/assets/logos/logo.png"></img>
                <!-- <span class="pic">头像</span> -->
            </div>
        </div>
    </div>
</template>
<script>
import { mapActions, mapGetters } from "vuex"
import LangSwitch from "@/components/LangSwitch.vue"


export default{
    components: { LangSwitch },
    data(){
        return{
            
        }
    },
    computed: {
        ...mapGetters({
            page2: "page/page2",
            page3: "page/page3",
            page1: "page/page1",
            picker5: "picker/picker5",
            picker7: "picker/picker7"
        })
    },
    methods:{
        ...mapActions({
            changepage2: "page/changepage2",
            changepage3: "page/changepage3",
            changepage1: "page/changepage1",
            changepicker5: "picker/changepicker5",
            changepicker7: "picker/changepicker7"
        }),
        jumpTo(num){
            switch(num){
                case 1: 
                    this.changepage2(0)
                    this.changepage1(1)
                    this.changepage3(0)
                    // this.$router.push({ path: '/assessResults', hash: '#assess-result' });
                    break;
                case 2:
                    // this.$router.push({ path: '/batchCompute', hash: '#batch-compute' });
                    this.changepage2(1)
                    this.changepage1(0)
                    this.changepage3(0)
                    this.changepicker7(0)
                    break;
                case 3:
                    this.$router.push('/');
                    break;     
                case 4:
                    this.changepage2(0)
                    this.changepage1(0)
                    this.changepage3(1)
                    this.changepicker5(0)
                break;           
            }
        }
    }
}
</script>
<style scoped>
.header{
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 68px;
    background: #1F60A7;
}
.left{
    display: flex;
    align-items: center
}
.header .left img{
    height: 32px;
    width: 32px;
    margin: 0 12px 0 18px
}
.header .right .user img{
    height: 32px;
    width: 32px;
    margin: auto 20px;
}
.header .right .user{
    display: flex;
    align-items: center
}
.left .title{
    white-space: nowrap;
    height: 30px;
    font-size: 22px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    color: #FFFFFF;
    line-height: 30px;
}
.right{
    display: flex;
    align-items: center
}
.right .menu{
    /* margin: 40px; */
    /* 宽度随译文自适应，不被压缩 */
    padding: 20px 22px;
    cursor: pointer;
    min-width: 120px;
    flex-shrink: 0;
    white-space: nowrap;
    display: flex;
    align-items: center;
    text-align: center;
    justify-content: center
}
.right .menu:hover{
    background: #195392;
}
.chengeit{
  background: #195392;
}
.right .menu img{
    width: 20px;
    height: 20px;
    margin-right: 10px;
}
.right .menu span{ 
    height: 25px;
    font-size: 18px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    color: #FFFFFF;
    line-height: 25px;
    /* margin: auto */
}
.el-divider{
    width: 2px;
    height: 21px;
    background: rgba(255,255,255,0.1);
    margin: 0
}
/* 语言切换按钮间距 */
.right .lang{
    margin: 0 10px;
}
</style>
