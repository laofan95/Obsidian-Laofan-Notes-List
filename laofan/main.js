const { Plugin, ItemView, FileView, Menu, setIcon, setTooltip, Notice, Modal, FuzzySuggestModal, TFile, TFolder, PluginSettingTab, Setting, Keymap, MarkdownView, requestUrl, Platform } = require('obsidian');

const VIEW_TYPE = 'laofan-notes-list';
const HTML_LIST_VIEW_TYPE = 'laofan-html-list';
const HTML_PREVIEW_VIEW_TYPE = 'laofan-html-preview';
const HTML_DOUBLE_CLICK_DELAY = 500;
const NOTE_INFO_VIEW_TYPE = 'laofan-note-info';
const DEFAULT_METADATA_SNAPSHOT_PATH = '_Agent系统/Agent元数据快照-来自laofan插件';

// SVG 图标常量（缩略图占位）
const SVG_THUMB_IMAGE = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M0 0m93.090909 0l837.818182 0q93.090909 0 93.090909 93.090909l0 837.818182q0 93.090909-93.090909 93.090909l-837.818182 0q-93.090909 0-93.090909-93.090909l0-837.818182q0-93.090909 93.090909-93.090909Z" fill="#F6AD00"/><path d="M247.121455 709.457455l101.783272-149.608728a15.825455 15.825455 0 0 1 24.192-2.385454l67.258182 65.908363 147.595636-231.330909a15.825455 15.825455 0 0 1 27.066182 0.605091l183.389091 317.812364a15.825455 15.825455 0 0 1-13.719273 23.738182H260.224A15.825455 15.825455 0 0 1 247.121455 709.469091z" fill="#FFF7F7"/><path d="M357.399273 370.699636m-79.790546 0a79.790545 79.790545 0 1 0 159.581091 0 79.790545 79.790545 0 1 0-159.581091 0Z" fill="#FFFFFF"/></svg>`;
const SVG_THUMB_AUDIO = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M0 0m93.090909 0l837.818182 0q93.090909 0 93.090909 93.090909l0 837.818182q0 93.090909-93.090909 93.090909l-837.818182 0q-93.090909 0-93.090909-93.090909l0-837.818182q0-93.090909 93.090909-93.090909Z" fill="#F16C00"/><path d="M754.432 452.305455a63.534545 63.534545 0 0 1-9.402182 22.772363c-3.735273 5.725091-7.528727 9.553455-11.333818 7.610182-3.735273 0-5.666909-24.715636-7.470545-28.555636a74.274909 74.274909 0 0 1-5.66691-20.875637c-1.873455-15.220364-7.540364-28.625455-17.000727-34.280727-9.402182-7.610182-22.551273-13.335273-39.552-17.163636-18.443636-3.607273-35.84-11.403636-50.874182-22.772364-15.069091-11.450182-32.011636-20.945455-41.425454-32.395636-9.460364-9.495273-16.989091-11.438545-20.736-9.495273-5.666909 1.885091-7.528727 7.610182-7.528727 13.335273v353.908363c0 9.565091-1.861818 20.945455-5.66691 32.395637-3.746909 11.438545-5.666909 22.830545-15.06909 34.210909-9.413818 11.450182-22.609455 19.060364-39.552 26.670545-16.989091 7.610182-37.678545 11.438545-60.346182 13.335273a135.726545 135.726545 0 0 1-67.816728-13.335273 135.330909 135.330909 0 0 1-47.080727-36.165818C296.576 726.283636 290.909091 711.063273 290.909091 692.002909c0-17.105455 7.586909-34.210909 24.529454-49.431273 15.080727-15.220364 32.011636-26.670545 50.885819-32.395636 18.804364-5.713455 35.805091-9.495273 52.747636-9.495273 16.989091 0 43.345455 0 56.552727 3.84 13.137455 3.770182 22.597818 5.713455 30.138182 7.610182v-336.872727c0-11.438545 3.735273-20.875636 9.402182-28.485818 5.666909-7.610182 15.069091-11.450182 24.482909-13.335273 9.460364-1.885091 16.989091 0 22.656 5.725091 5.666909 3.770182 0 11.438545 7.482182 18.990545a699.869091 699.869091 0 0 0 22.667636 28.555637c9.402182 11.438545 20.677818 20.945455 35.746909 30.440727 13.207273 9.495273 24.529455 15.220364 33.943273 20.945454 9.402182 3.770182 18.862545 7.610182 26.402909 11.438546 7.528727 3.781818 16.942545 7.563636 24.471273 13.277091 7.540364 5.725091 16.989091 13.335273 26.344727 24.785454 9.460364 11.438545 15.069091 20.875636 17.000727 32.325819 0 11.438545 0 22.830545-1.931636 32.325818v0.058182z" fill="#FFFFFF"/></svg>`;
const SVG_THUMB_TEXT = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M694.857143 243.983673H329.142857c-11.493878 0-20.897959-9.404082-20.897959-20.897959s9.404082-20.897959 20.897959-20.897959h365.714286c11.493878 0 20.897959 9.404082 20.897959 20.897959s-9.404082 20.897959-20.897959 20.897959z" fill="#333333"/><path d="M820.244898 459.755102H203.755102V177.632653c0-45.97551 37.616327-83.591837 83.591837-83.591837h449.306122c45.97551 0 83.591837 37.616327 83.591837 83.591837v282.122449zM245.55102 417.959184h532.89796V177.632653c0-22.987755-18.808163-41.795918-41.795919-41.795918H287.346939c-22.987755 0-41.795918 18.808163-41.795919 41.795918v240.326531zM736.653061 929.959184H287.346939c-45.97551 0-83.591837-37.616327-83.591837-83.591837v-114.938776h616.489796v114.938776c0 45.97551-37.616327 83.591837-83.591837 83.591837z m-491.102041-156.734694v73.142857c0 22.987755 18.808163 41.795918 41.795919 41.795918h449.306122c22.987755 0 41.795918-18.808163 41.795919-41.795918v-73.142857H245.55102z" fill="#333333"/><path d="M846.367347 773.22449H177.632653c-45.97551 0-83.591837-37.616327-83.591837-83.591837V501.55102c0-45.97551 37.616327-83.591837 83.591837-83.591836h668.734694c45.97551 0 83.591837 37.616327 83.591837 83.591836v188.081633c0 45.97551-37.616327 83.591837-83.591837 83.591837zM177.632653 459.755102c-22.987755 0-41.795918 18.808163-41.795918 41.795918v188.081633c0 22.987755 18.808163 41.795918 41.795918 41.795918h668.734694c22.987755 0 41.795918-18.808163 41.795918-41.795918V501.55102c0-22.987755-18.808163-41.795918-41.795918-41.795918H177.632653zM694.857143 351.608163H329.142857c-11.493878 0-20.897959-9.404082-20.897959-20.897959s9.404082-20.897959 20.897959-20.897959h365.714286c11.493878 0 20.897959 9.404082 20.897959 20.897959s-9.404082 20.897959-20.897959 20.897959z" fill="#333333"/></svg>`;
const SVG_THUMB_FOLDER = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M0 139.636364a46.545455 46.545455 0 0 1 46.545455-46.545455h354.897454a51.2 51.2 0 0 1 47.057455 31.034182L473.6 182.679273 977.454545 182.690909a46.545455 46.545455 0 0 1 46.545455 46.545455v546.909091a46.545455 46.545455 0 0 1-46.545455 46.545454H46.545455a46.545455 46.545455 0 0 1-46.545455-46.545454V139.636364z" fill="#FFA000"/><path d="M0 276.945455m46.545455 0l930.90909 0q46.545455 0 46.545455 46.545454l0 558.545455q0 46.545455-46.545455 46.545454l-930.90909 0q-46.545455 0-46.545455-46.545454l0-558.545455q0-46.545455 46.545455-46.545454Z" fill="#FFCA28"/></svg>`;
const SVG_EMPTY_STATE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`;

const SVG_THUMB_ARCHIVE = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M704.77913 82.365217H288.50087c-31.610435 0-57.433043 25.822609-57.433044 57.433044v744.403478c0 31.610435 25.822609 57.433043 57.433044 57.433044h545.391304c31.610435 0 57.433043-25.822609 57.433043-57.433044V268.911304l-186.546087-186.546087z" fill="#E4F5F9"/><path d="M704.77913 211.478261c0 31.610435 25.822609 57.433043 57.433044 57.433043h129.113043l-186.546087-186.546087v129.113044z" fill="#58CFF9"/><path d="M501.76 833.892174H164.285217c-17.363478 0-31.610435-13.356522-31.610434-29.829565V658.921739c0-16.473043 14.246957-29.829565 31.610434-29.829565h337.029566c17.363478 0 31.610435 13.356522 31.610434 29.829565v144.695652c0.445217 16.918261-13.801739 30.274783-31.165217 30.274783z" fill="#21B7F9"/><path d="M239.972174 767.554783v30.274782h-28.048696v-30.274782h28.048696zM307.2 676.730435v26.713043l-27.158261 69.899131H307.2v24.486956H244.424348v-25.377391l27.603478-71.68h-24.932174V676.730435H307.2zM353.502609 650.017391v19.144348h-37.843479V650.017391h37.843479z m0 26.713044v121.09913h-37.843479V676.730435h37.843479zM404.257391 676.730435l-0.445217 10.685217c3.116522-4.452174 7.123478-7.568696 10.685217-9.794782 4.006957-2.226087 8.45913-3.116522 12.911305-3.116522 5.787826 0 10.685217 1.335652 14.692174 4.452174s6.678261 6.678261 8.013913 10.685217 1.335652 10.685217 1.335652 20.48V761.321739c0 11.130435-0.445217 18.69913-1.78087 23.596522s-4.006957 8.45913-8.013913 11.130435-8.904348 4.006957-14.692174 4.006956c-4.452174 0-8.904348-0.890435-12.911304-3.116522s-7.568696-5.342609-10.685217-9.349565v27.603478h-36.953044V676.730435h37.843478z m10.24 35.172174c0-7.568696-0.445217-12.02087-0.890434-13.801739s-2.226087-2.226087-4.452174-2.226087-4.006957 0.890435-4.897392 2.671304-0.890435 6.233043-0.890434 13.356522v50.309565c0 7.123478 0.445217 12.02087 0.890434 13.801739s2.226087 2.671304 4.897392 2.671304c2.226087 0 4.006957-0.890435 4.452174-2.671304s0.890435-5.787826 0.890434-12.02087v-52.090434z" fill="#FFFFFF"/><path d="M428.29913 463.026087h29.829566v29.829565h-29.829566V463.026087z m44.966957-44.966957H413.161739v89.933913h60.104348V418.05913zM473.266087 283.158261h-30.274783v29.829565h30.274783v30.274783h-30.274783v29.829565h30.274783v30.274783h-30.274783v-30.274783h-29.829565v-29.829565h29.829565v-30.274783h-29.829565v-29.829565h29.829565v-29.829565h-29.829565v-30.274783h29.829565v30.274783h30.274783z" fill="#58CFF9"/></svg>`;
const SVG_THUMB_DOC = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M146.863158 0h538.947368l296.421053 296.421053v619.789473c0 59.284211-48.505263 107.789474-107.789474 107.789474H146.863158c-59.284211 0-107.789474-48.505263-107.789474-107.789474V107.789474c0-59.284211 48.505263-107.789474 107.789474-107.789474z" fill="#2F77F1"/><path d="M688.505263 0l296.421053 296.421053h-296.421053V0zM549.726316 661.557895H142.821053c-14.821053 0-25.6-12.126316-25.6-25.6V633.263158c0-14.821053 12.126316-25.6 25.6-25.6h406.905263c13.473684 0 25.6 12.126316 25.6 25.6v2.694737c0 13.473684-10.778947 25.6-25.6 25.6z m-134.736842-350.31579H142.821053c-14.821053 0-25.6-10.778947-25.6-25.6V282.947368c0-14.821053 12.126316-25.6 25.6-25.6h272.168421c13.473684 0 25.6 12.126316 25.6 25.6v2.694737c0 13.473684-10.778947 25.6-25.6 25.6z m-272.168421 121.263158h245.221052c13.473684 0 25.6 12.126316 25.6 25.6v2.694737c0 13.473684-12.126316 25.6-25.6 25.6H142.821053c-14.821053 0-25.6-10.778947-25.6-25.6V458.105263c0-14.821053 12.126316-25.6 25.6-25.6z" fill="#AFFCFE"/></svg>`;
const SVG_THUMB_SHEET = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M146.863158 0h538.947368l296.421053 296.421053v619.789473c0 59.284211-48.505263 107.789474-107.789474 107.789474H146.863158c-59.284211 0-107.789474-48.505263-107.789474-107.789474V107.789474c0-59.284211 48.505263-107.789474 107.789474-107.789474z" fill="#2F77F1"/><path d="M688.505263 0l296.421053 296.421053h-296.421053V0zM549.726316 661.557895H142.821053c-14.821053 0-25.6-12.126316-25.6-25.6V633.263158c0-14.821053 12.126316-25.6 25.6-25.6h406.905263c13.473684 0 25.6 12.126316 25.6 25.6v2.694737c0 13.473684-10.778947 25.6-25.6 25.6z m-134.736842-350.31579H142.821053c-14.821053 0-25.6-10.778947-25.6-25.6V282.947368c0-14.821053 12.126316-25.6 25.6-25.6h272.168421c13.473684 0 25.6 12.126316 25.6 25.6v2.694737c0 13.473684-10.778947 25.6-25.6 25.6z m-272.168421 121.263158h245.221052c13.473684 0 25.6 12.126316 25.6 25.6v2.694737c0 13.473684-12.126316 25.6-25.6 25.6H142.821053c-14.821053 0-25.6-10.778947-25.6-25.6V458.105263c0-14.821053 12.126316-25.6 25.6-25.6z" fill="#58C9B9"/></svg>`;
const SVG_THUMB_SLIDE = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M0 0m93.090909 0l837.818182 0q93.090909 0 93.090909 93.090909l0 837.818182q0 93.090909-93.090909 93.090909l-837.818182 0q-93.090909 0-93.090909-93.090909l0-837.818182q0-93.090909 93.090909-93.090909Z" fill="#D04423"/><path d="M256 304h512v416H256z" fill="#E85533"/><path d="M448 400v112L560 456z" fill="#FFFFFF"/></svg>`;
const SVG_THUMB_CODE = `<svg viewBox="0 0 1024 1024" class="laofan-thumb-fallback"><path d="M0 0m93.090909 0l837.818182 0q93.090909 0 93.090909 93.090909l0 837.818182q0 93.090909-93.090909 93.090909l-837.818182 0q-93.090909 0-93.090909-93.090909l0-837.818182q0-93.090909 93.090909-93.090909Z" fill="#5B7A99"/><path d="M407.3 320L269 512l138.3 192 31.4-22.4L322.4 512l116.3-169.6zM616.7 320L755 512l-138.3 192-31.4-22.4L701.6 512 585.3 342.4zM528.7 272l-45.4 352h33.4l45.4-352z" fill="#FFFFFF"/></svg>`;

const AUDIO_EXTENSIONS = ['mp3','wav','flac','aac','ogg','wma','m4a','ape','wv'];
const TEXT_EXTENSIONS = ['txt','log','md','markdown','csv','json','xml','yaml','yml','ini','cfg','conf','toml'];
const ARCHIVE_EXTENSIONS = ['zip','rar','7z','tar','gz','bz2','xz','cab','iso','dmg'];
const DOC_EXTENSIONS = ['doc','docx','pdf','rtf'];
const SHEET_EXTENSIONS = ['xls','xlsx'];
const SLIDE_EXTENSIONS = ['ppt','pptx'];
const CODE_EXTENSIONS = ['js','jsx','ts','tsx','py','java','html','htm','css','scss','less','go','rs','rb','php','sh','bash','zsh','c','cpp','h','hpp','kt','swift','vue','lua','pl','r','sql','swift'];

// 自定义确认对话框
class DeleteAttachmentModal extends Modal {
    constructor(app, message, onConfirm, onCancel, onDismiss) {
        super(app);
        this.message = message;
        this.onConfirm = onConfirm;
        this.onCancel = onCancel;
        this.onDismiss = onDismiss;
        this.userAction = null; // 记录用户的操作：'confirm', 'cancel', 或 null（关闭X）
    }

    onOpen() {
        const { contentEl, titleEl, modalEl } = this;
        titleEl.setText('⚠️附件删除确认');
        
        // 添加类名以便通过 CSS 移除背景模糊效果
        const modalContainer = modalEl.closest('.modal-container');
        if (modalContainer) {
            modalContainer.addClass('laofan-delete-modal-container');
            // 直接设置背景为透明
            const modalBg = modalContainer.querySelector('.modal-bg');
            if (modalBg) {
                modalBg.style.backgroundColor = 'transparent';
                modalBg.style.background = 'transparent';
                modalBg.style.backdropFilter = 'none';
                modalBg.style.webkitBackdropFilter = 'none';
            }
        }
        
        // 显示消息内容
        const messageEl = contentEl.createDiv();
        messageEl.textContent = this.message;
        messageEl.style.marginBottom = '20px';
        messageEl.style.whiteSpace = 'pre-line';
        
        // 按钮容器
        const buttonContainer = contentEl.createDiv();
        buttonContainer.style.display = 'flex';
        buttonContainer.style.justifyContent = 'flex-end';
        buttonContainer.style.gap = '10px';
        buttonContainer.style.marginTop = '20px';
        
        // 仅删除笔记按钮（原来的取消按钮）
        const cancelBtn = buttonContainer.createEl('button', {
            text: '仅删除笔记',
            cls: 'mod-cta'
        });
        cancelBtn.addEventListener('click', () => {
            this.userAction = 'cancel';
            this.close();
        });
        
        // 确认删除附件按钮（原来的确定按钮）
        const confirmBtn = buttonContainer.createEl('button', {
            text: '确认删除附件',
            cls: 'mod-cta mod-warning'
        });
        confirmBtn.addEventListener('click', () => {
            this.userAction = 'confirm';
            this.close();
        });
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
        
        // 根据用户操作执行相应的回调
        if (this.userAction === 'confirm' && this.onConfirm) {
            this.onConfirm();
        } else if (this.userAction === 'cancel' && this.onCancel) {
            this.onCancel();
        }
        if (!this.userAction) this.onDismiss?.();
    }
}

// 自定义确认对话框（删除文件夹）
class DeleteFolderModal extends Modal {
    constructor(app, message, noteCount, onDeleteAll, onDeleteFolderOnly, onDismiss) {
        super(app);
        this.message = message;
        this.noteCount = noteCount;
        this.onDeleteAll = onDeleteAll;
        this.onDeleteFolderOnly = onDeleteFolderOnly;
        this.onDismiss = onDismiss;
        this.userAction = null; // 记录用户的操作：'deleteAll', 'deleteFolderOnly', 或 null（关闭X）
    }

    onOpen() {
        const { contentEl, titleEl, modalEl } = this;
        titleEl.setText('⚠️文件夹删除确认');
        
        // 添加类名以便通过 CSS 移除背景模糊效果
        const modalContainer = modalEl.closest('.modal-container');
        if (modalContainer) {
            modalContainer.addClass('laofan-delete-modal-container');
            // 直接设置背景为透明
            const modalBg = modalContainer.querySelector('.modal-bg');
            if (modalBg) {
                modalBg.style.backgroundColor = 'transparent';
                modalBg.style.background = 'transparent';
                modalBg.style.backdropFilter = 'none';
                modalBg.style.webkitBackdropFilter = 'none';
            }
        }
        
        // 显示消息内容
        const messageEl = contentEl.createDiv();
        messageEl.textContent = this.message;
        messageEl.style.marginBottom = '20px';
        messageEl.style.whiteSpace = 'pre-line';
        
        // 按钮容器
        const buttonContainer = contentEl.createDiv();
        buttonContainer.style.display = 'flex';
        buttonContainer.style.justifyContent = 'flex-end';
        buttonContainer.style.gap = '10px';
        buttonContainer.style.marginTop = '20px';
        
        // 只删除文件夹按钮（移动笔记到根目录）
        const deleteFolderOnlyBtn = buttonContainer.createEl('button', {
            text: '只删除文件夹',
            cls: 'mod-cta'
        });
        deleteFolderOnlyBtn.addEventListener('click', () => {
            this.userAction = 'deleteFolderOnly';
            this.close();
        });
        
        // 删除全部按钮（删除文件夹和所有笔记/附件）
        const deleteAllBtn = buttonContainer.createEl('button', {
            text: '删除全部笔记/附件',
            cls: 'mod-cta mod-warning'
        });
        deleteAllBtn.addEventListener('click', () => {
            this.userAction = 'deleteAll';
            this.close();
        });
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
        
        // 根据用户操作执行相应的回调
        if (this.userAction === 'deleteAll' && this.onDeleteAll) {
            this.onDeleteAll();
        } else if (this.userAction === 'deleteFolderOnly' && this.onDeleteFolderOnly) {
            this.onDeleteFolderOnly();
        }
        if (!this.userAction) this.onDismiss?.();
    }
}

// 文件夹选择对话框（用于移动笔记）
class FolderPickerModal extends FuzzySuggestModal {
    constructor(app, onSelect, { placeholder = '选择目标文件夹...', rootLabel = '📁 根目录' } = {}) {
        super(app);
        this.onSelect = onSelect;
        this.rootLabel = rootLabel;
        this.setPlaceholder(placeholder);
    }

    getItems() {
        const folders = [{ path: '', name: this.rootLabel }];
        this.app.vault.getAllLoadedFiles().forEach(file => {
            if (file instanceof TFolder) {
                if (file.path && file.path !== '/' && !file.path.startsWith('.')) {
                    folders.push({ path: file.path, name: file.path });
                }
            }
        });
        return folders;
    }

    getItemText(item) {
        return item.name;
    }

    onChooseItem(item, evt) {
        if (this.onSelect) {
            this.onSelect(item.path);
        }
    }
}

// 网页导入对话框
class WebImportModal extends Modal {
    constructor(app, plugin) {
        super(app);
        this.plugin = plugin;
        this.url = '';
        this.downloadImages = plugin.settings.webImportDownloadImages || false;
        this.useAI = false;
        this.selectedTag = '';
        this.extractedContent = null;
        this.aiResult = null;
        this.selectedAiTags = [];
        this.selectedAiLinks = [];
        this.selectedAiLinkReasons = {};
        this.targetFolder = plugin.settings.webImportDefaultFolder || 'Web Import';
    }

    async onOpen() {
        const { contentEl, titleEl } = this;
        titleEl.setText('🌐 提取视频笔记文章');
        
        contentEl.addClass('laofan-web-import-modal');
        
        const textareaRow = contentEl.createDiv({ cls: 'laofan-web-import-row' });
        textareaRow.createEl('p', { text: '在下方粘贴分享文本：' });
        this.textarea = textareaRow.createEl('textarea', { 
            cls: 'laofan-web-import-textarea',
            attr: { placeholder: '例如：分享了一篇笔记 https://xxx.com/article/123...' }
        });
        
        // 抖音后端状态指示
        this.douyinStatusEl = contentEl.createDiv({ cls: 'laofan-douyin-modal-status' });
        this.updateDouyinStatus();
        
        const platformRow = contentEl.createDiv({ cls: 'laofan-web-import-platform-row' });
        platformRow.createEl('span', { text: '支持平台：', cls: 'laofan-web-import-platform-label' });
        const platforms = ['小红书', '微信公众号', '知乎', 'B站', '抖音', '微博', '今日头条', '简书', 'CSDN', '掘金', 'GitHub', '其他网页'];
        platforms.forEach(p => {
            platformRow.createEl('span', { text: p, cls: 'laofan-web-import-platform-tag' });
        });
        
        this.noteStatusEl = contentEl.createDiv({ cls: 'laofan-web-import-note-status' });
        this.noteStatusEl.style.display = 'none';
        
        let statusCheckTimer = null;
        this.textarea.addEventListener('input', () => {
            clearTimeout(statusCheckTimer);
            statusCheckTimer = setTimeout(() => this.checkNoteStatus(), 500);
        });
        
        const folderRow = contentEl.createDiv({ cls: 'laofan-web-import-row' });
        const folderHeader = folderRow.createDiv({ cls: 'laofan-web-import-folder-header' });
        folderHeader.createEl('p', { text: '选择分类（存储目录）：' });
        
        const folderInputWrapper = folderHeader.createDiv({ cls: 'laofan-web-import-folder-input-wrapper' });
        this.folderInput = folderInputWrapper.createEl('input', {
            type: 'text',
            cls: 'laofan-web-import-folder-input',
            attr: { placeholder: '点击选择或输入目录...' }
        });
        this.folderInput.value = this.plugin.settings.webImportLastFolder || this.plugin.settings.webImportDefaultFolder || '/';
        this.targetFolder = this.folderInput.value;
        
        const folderDropdown = folderInputWrapper.createEl('div', { cls: 'laofan-web-import-folder-dropdown' });
        folderDropdown.style.display = 'none';
        
        const folderBtn = folderHeader.createEl('button', { text: '保存', cls: 'laofan-web-import-chip laofan-web-import-chip--add' });
        
        const updateFolderBtn = () => {
            const val = this.folderInput.value.trim();
            const exists = val === '/' || this.app.vault.getAbstractFileByPath(val) !== null;
            folderBtn.textContent = exists ? '保存' : '新建';
            folderBtn.style.display = exists ? 'none' : 'inline-block';
        };
        updateFolderBtn();
        
        const renderFolderDropdown = (filter = '') => {
            folderDropdown.empty();
            const folders = this.getFolders();
            const filtered = filter ? folders.filter(f => f.toLowerCase().includes(filter.toLowerCase())) : folders;
            
            const rootBtn = folderDropdown.createDiv({ cls: 'laofan-web-import-folder-item' });
            if (this.targetFolder === '/') rootBtn.addClass('laofan-web-import-folder-item--selected');
            rootBtn.textContent = '/ (根目录)';
            rootBtn.addEventListener('click', () => {
                this.targetFolder = '/';
                this.folderInput.value = '/';
                this.plugin.settings.webImportLastFolder = '/';
                this.plugin.saveSettings();
                folderDropdown.style.display = 'none';
                updateFolderBtn();
            });
            
            filtered.forEach(folder => {
                const depth = folder.split('/').length - 1;
                if (depth > 2) return;
                
                const item = folderDropdown.createDiv({ cls: 'laofan-web-import-folder-item' });
                if (folder === this.targetFolder) item.addClass('laofan-web-import-folder-item--selected');
                item.textContent = folder;
                item.addEventListener('click', () => {
                    this.targetFolder = folder;
                    this.folderInput.value = folder;
                    this.plugin.settings.webImportLastFolder = folder;
                    this.plugin.saveSettings();
                    folderDropdown.style.display = 'none';
                    updateFolderBtn();
                });
            });
            
            if (filtered.length === 0 && filter) {
                const empty = folderDropdown.createDiv({ cls: 'laofan-web-import-folder-item' });
                empty.style.color = 'var(--text-muted)';
                empty.style.cursor = 'default';
                empty.textContent = `无匹配目录，输入后点击"新建"创建`;
            }
        };
        
        this.folderInput.addEventListener('focus', () => {
            renderFolderDropdown(this.folderInput.value);
            folderDropdown.style.display = 'block';
        });
        
        this.folderInput.addEventListener('input', () => {
            this.targetFolder = this.folderInput.value.trim() || '/';
            renderFolderDropdown(this.folderInput.value);
            folderDropdown.style.display = 'block';
            updateFolderBtn();
        });
        
        // 点击外部关闭文件夹下拉框（保存引用以便 onClose 清理）
        this._folderCloseHandler = (e) => {
            if (!folderInputWrapper.contains(e.target)) {
                folderDropdown.style.display = 'none';
            }
        };
        document.addEventListener('click', this._folderCloseHandler);
        
        folderBtn.addEventListener('click', async () => {
            const folderPath = this.folderInput.value.trim();
            if (!folderPath || folderPath === '/') {
                this.targetFolder = '/';
                return;
            }
            
            const exists = this.app.vault.getAbstractFileByPath(folderPath);
            if (!exists) {
                try {
                    const parts = folderPath.split('/');
                    let currentPath = '';
                    for (const part of parts) {
                        currentPath = currentPath ? `${currentPath}/${part}` : part;
                        if (!this.app.vault.getAbstractFileByPath(currentPath)) {
                            await this.app.vault.createFolder(currentPath);
                        }
                    }
                    new Notice(`已创建目录：${folderPath}`, 2000);
                } catch (e) {
                    new Notice('创建文件夹失败：' + e.message, 3000);
                    return;
                }
            }
            this.targetFolder = folderPath;
            this.plugin.settings.webImportLastFolder = folderPath;
            await this.plugin.saveSettings();
            updateFolderBtn();
        });
        
        const tagRow = contentEl.createDiv({ cls: 'laofan-web-import-row' });
        tagRow.createEl('p', { text: '选择标签：' });
        const tagContainer = tagRow.createEl('div', { cls: 'laofan-web-import-chip-container' });
        
        const presetTags = this.plugin.settings.webImportPresetTags || [];
        this.selectedTag = presetTags[0] || '';
        
        const renderTags = () => {
            tagContainer.empty();
            const tags = this.plugin.settings.webImportPresetTags || [];
            
            if (tags.length === 0) {
                const empty = tagContainer.createEl('span', { text: '暂无预设标签，点击"+ 新建"添加', cls: 'laofan-web-import-tag-empty' });
            }
            
            tags.forEach(tag => {
                const btn = tagContainer.createEl('button', { text: tag, cls: 'laofan-web-import-chip' });
                if (tag === this.selectedTag) btn.classList.add('laofan-web-import-chip--selected');
                btn.addEventListener('click', () => {
                    this.selectedTag = this.selectedTag === tag ? '' : tag;
                    renderTags();
                });
            });
            
            const addBtn = tagContainer.createEl('button', { text: '+ 新建', cls: 'laofan-web-import-chip laofan-web-import-chip--add' });
            addBtn.addEventListener('click', async () => {
                const newTag = await this.promptForTagName();
                if (newTag) {
                    if (!this.plugin.settings.webImportPresetTags) {
                        this.plugin.settings.webImportPresetTags = [];
                    }
                    if (!this.plugin.settings.webImportPresetTags.includes(newTag)) {
                        this.plugin.settings.webImportPresetTags.push(newTag);
                        await this.plugin.saveSettings();
                        this.selectedTag = newTag;
                        renderTags();
                        new Notice(`已添加标签：${newTag}`, 2000);
                    }
                }
            });
        };
        renderTags();
        
        const aiRow = contentEl.createDiv({ cls: ['laofan-web-import-row', 'laofan-web-import-ai-row'] });
        const aiBtn = aiRow.createEl('button', { text: '🤖 AI 分析', cls: 'laofan-web-import-ai-button' });
        const aiStatus = aiRow.createEl('span', { cls: 'laofan-web-import-ai-status' });
        
        this.aiResultPanel = contentEl.createDiv({ cls: 'laofan-web-import-ai-result-panel' });
        this.aiResultPanel.style.display = 'none';
        
        aiBtn.addEventListener('click', async () => {
            if (!this.plugin.settings.deepseekApiKey) {
                new Notice('请先在设置中配置 DeepSeek API Key', 3000);
                return;
            }
            
            const url = this.extractURL(this.textarea.value);
            if (!url) {
                new Notice('请先输入有效的 URL', 2000);
                return;
            }
            
            aiBtn.disabled = true;
            aiBtn.textContent = '⏳ 分析中...';
            aiStatus.textContent = '';
            this.aiResultPanel.style.display = 'none';
            
            try {
                const response = await requestUrl({
                    url: url,
                    method: 'GET',
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                const html = response.text;
                
                let webContent = this.plugin.parseXHSContent(html, url);
                if (!webContent) {
                    webContent = this.plugin.parseHTMLContent(html, url);
                }
                
                this.extractedContent = webContent;
                
                const aiResult = await this.plugin.callAIWebAnalyzer(webContent);
                this.aiResult = aiResult;
                this.useAI = true;
                this.selectedAiTags = [];
                this.selectedAiLinks = [];
                
                if (aiResult) {
                    aiBtn.textContent = '✅ 已分析';
                    aiBtn.classList.add('laofan-web-import-ai-button--done');
                    aiStatus.textContent = '';
                    this.renderAIResultPanel(aiResult);
                } else {
                    aiBtn.textContent = '❌ 分析失败';
                    aiStatus.textContent = '请检查 API Key 或网络';
                }
            } catch (e) {
                aiBtn.textContent = '❌ 分析失败';
                aiStatus.textContent = e.message;
            } finally {
                aiBtn.disabled = false;
            }
        });
        
        const downloadRow = contentEl.createDiv({ cls: ['laofan-web-import-row', 'laofan-web-import-download-row'] }).createEl('div', { cls: 'laofan-web-import-download-wrapper' });
        const downloadId = 'laofan-web-import-download-checkbox';
        this.downloadCheckbox = downloadRow.createEl('input', { attr: { type: 'checkbox', id: downloadId } });
        this.downloadCheckbox.checked = this.downloadImages;
        downloadRow.createEl('label', { text: '下载图片到本地', cls: 'laofan-web-import-download-label', attr: { for: downloadId } });
        
        // === 抖音操作区 ===
        const douyinFooter = contentEl.createDiv({ cls: 'douyin-modal-footer' });
        this.douyinFooter = douyinFooter;
        douyinFooter.style.display = 'none';
        this.douyinCancelBtn = douyinFooter.createEl('button', { text: '取消', cls: 'douyin-btn-cancel' });
        this.douyinCancelBtn.style.display = 'none';
        this.douyinCancelBtn.addEventListener('click', () => {
            this.douyinProgressEl.style.display = 'none';
            this.douyinCancelBtn.style.display = 'none';
            this.douyinFooter.style.display = '';
            this.douyinVideoBtn.style.display = '';
            this.douyinTextBtn.style.display = '';
        });
        this.douyinVideoBtn = douyinFooter.createEl('button', { text: '提取视频', cls: 'douyin-btn-secondary' });
        this.douyinVideoBtn.addEventListener('click', () => {
            const url = this.extractURL(this.textarea.value.trim());
            if (url && this.isDouyinUrl(url)) {
                this.handleDouyinImport('video_only');
            } else {
                new Notice('请先粘贴抖音分享链接', 2000);
            }
        });
        this.douyinTextBtn = douyinFooter.createEl('button', { text: '提取文案', cls: 'mod-cta douyin-btn-primary' });
        this.douyinTextBtn.addEventListener('click', () => {
            const url = this.extractURL(this.textarea.value.trim());
            if (url && this.isDouyinUrl(url)) {
                this.handleDouyinImport('full');
            } else {
                new Notice('请先粘贴抖音分享链接', 2000);
            }
        });
        
        // 抖音进度状态
        this.douyinProgressEl = contentEl.createDiv({ cls: 'laofan-douyin-progress' });
        this.douyinProgressEl.style.display = 'none';
        this.douyinVideoBtn.style.display = 'none';
        this.douyinTextBtn.style.display = 'none';
        
        const buttonRow = contentEl.createEl('div', { cls: ['laofan-web-import-row', 'laofan-web-import-button-row'] });
        this.importBtn = buttonRow.createEl('button', { text: '导入', cls: 'laofan-web-import-submit-button' });
        this.importBtn.addEventListener('click', () => this.handleImport());
        
        this.viewBtn = buttonRow.createEl('button', { text: '查看', cls: 'laofan-web-import-view-button' });
        this.viewBtn.style.display = 'none';
        this.viewBtn.addEventListener('click', () => this.openExistingNote());
        
        this.importNewBtn = buttonRow.createEl('button', { text: '导入新笔记', cls: 'laofan-web-import-submit-button' });
        this.importNewBtn.style.display = 'none';
        this.importNewBtn.addEventListener('click', () => this.handleImport());
        
        this.statusEl = contentEl.createDiv({ cls: 'laofan-web-import-status' });
        
        this.textarea.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.handleImport();
            }
        });
        
        this.downloadCheckbox.addEventListener('change', (e) => {
            this.downloadImages = e.target.checked;
        });
    }

    getTopTags() {
        const presetTags = this.plugin.settings.webImportPresetTags || [];
        
        const tagCounts = this.app.metadataCache.getTags();
        const sortedVaultTags = Object.keys(tagCounts)
            .sort((a, b) => tagCounts[b] - tagCounts[a])
            .map(tag => tag.replace('#', ''));
        
        const allTags = [...presetTags, ...sortedVaultTags];
        const uniqueTags = [...new Set(allTags)];
        
        const maxTags = this.plugin.settings.webImportMaxTags || 5;
        return uniqueTags.slice(0, maxTags);
    }

    renderAIResultPanel(aiResult) {
        const panel = this.aiResultPanel;
        panel.empty();
        panel.style.display = 'block';
        
        const summarySection = panel.createDiv({ cls: 'laofan-web-import-ai-section' });
        summarySection.createEl('div', { text: '📋 AI 摘要', cls: 'laofan-web-import-ai-section-title' });
        
        const summaryTextarea = summarySection.createEl('textarea', {
            cls: 'laofan-web-import-ai-summary-input',
            attr: { rows: '3' }
        });
        summaryTextarea.value = aiResult.summary || '';
        summaryTextarea.addEventListener('input', () => {
            this.aiResult.summary = summaryTextarea.value;
        });
        
        if (aiResult.suggestedTags && aiResult.suggestedTags.length > 0) {
            const tagSection = panel.createDiv({ cls: 'laofan-web-import-ai-section' });
            tagSection.createEl('div', { text: '🏷️ AI 建议标签', cls: 'laofan-web-import-ai-section-title' });
            
            const tagList = tagSection.createDiv({ cls: 'laofan-web-import-ai-tag-list' });
            
            const tagCountMap = {};
            try {
                const vaultTags = this.app.metadataCache.getTags();
                aiResult.suggestedTags.forEach(tag => {
                    const cleanTag = tag.replace('#', '');
                    tagCountMap[cleanTag] = vaultTags['#' + cleanTag] || 0;
                });
            } catch (e) {}
            
            aiResult.suggestedTags.forEach(tag => {
                const cleanTag = tag.replace('#', '');
                const tagItem = tagList.createEl('span', { cls: 'laofan-web-import-ai-tag-item' });
                tagItem.createEl('span', { text: cleanTag, cls: 'laofan-web-import-ai-tag-name' });
                tagItem.createEl('span', { text: String(tagCountMap[cleanTag] || 0), cls: 'laofan-web-import-ai-tag-count' });
                
                const addBtn = tagItem.createEl('span', { text: '+', cls: 'laofan-web-import-ai-tag-add', attr: { title: '采纳标签' } });
                addBtn.addEventListener('click', () => {
                    if (this.selectedAiTags.includes(cleanTag)) {
                        this.selectedAiTags = this.selectedAiTags.filter(t => t !== cleanTag);
                        tagItem.classList.remove('laofan-web-import-ai-tag-item--selected');
                        addBtn.textContent = '+';
                    } else {
                        this.selectedAiTags.push(cleanTag);
                        tagItem.classList.add('laofan-web-import-ai-tag-item--selected');
                        addBtn.textContent = '✓';
                    }
                });
            });
            
            const acceptAllTagsBtn = tagSection.createEl('button', { text: '采纳全部标签', cls: 'laofan-web-import-ai-accept-btn' });
            acceptAllTagsBtn.addEventListener('click', () => {
                this.selectedAiTags = [...aiResult.suggestedTags.map(t => t.replace('#', ''))];
                tagList.querySelectorAll('.laofan-web-import-ai-tag-item').forEach((item, i) => {
                    item.classList.add('laofan-web-import-ai-tag-item--selected');
                    const btn = item.querySelector('.laofan-web-import-ai-tag-add');
                    if (btn) btn.textContent = '✓';
                });
            });
        }
        
        if (aiResult.relatedNotes && aiResult.relatedNotes.length > 0) {
            const linkSection = panel.createDiv({ cls: 'laofan-web-import-ai-section' });
            linkSection.createEl('div', { text: '🔗 相关笔记推荐', cls: 'laofan-web-import-ai-section-title' });
            
            aiResult.relatedNotes.forEach(note => {
                const item = linkSection.createDiv({ cls: 'laofan-web-import-ai-link-item' });
                const header = item.createDiv({ cls: 'laofan-web-import-ai-link-header' });
                header.createEl('span', { text: note.name, cls: 'laofan-web-import-ai-link-name' });
                
                const linkBtn = header.createEl('button', { text: '+', cls: 'laofan-web-import-ai-link-btn', attr: { title: '插入双链' } });
                linkBtn.addEventListener('click', () => {
                    if (this.selectedAiLinks.includes(note.name)) {
                        this.selectedAiLinks = this.selectedAiLinks.filter(n => n !== note.name);
                        item.classList.remove('laofan-web-import-ai-link-item--selected');
                        linkBtn.textContent = '+';
                    } else {
                        this.selectedAiLinks.push(note.name);
                        this.selectedAiLinkReasons = this.selectedAiLinkReasons || {};
                        this.selectedAiLinkReasons[note.name] = note.reason || '';
                        item.classList.add('laofan-web-import-ai-link-item--selected');
                        linkBtn.textContent = '✓';
                    }
                });
                
                if (note.reason) {
                    item.createEl('div', { text: note.reason, cls: 'laofan-web-import-ai-link-reason' });
                }
            });
            
            const acceptAllLinksBtn = linkSection.createEl('button', { text: '采纳全部双链', cls: 'laofan-web-import-ai-accept-btn' });
            acceptAllLinksBtn.addEventListener('click', () => {
                this.selectedAiLinks = aiResult.relatedNotes.map(n => n.name);
                this.selectedAiLinkReasons = {};
                aiResult.relatedNotes.forEach(n => {
                    this.selectedAiLinkReasons[n.name] = n.reason || '';
                });
                linkSection.querySelectorAll('.laofan-web-import-ai-link-item').forEach(item => {
                    item.classList.add('laofan-web-import-ai-link-item--selected');
                    const btn = item.querySelector('.laofan-web-import-ai-link-btn');
                    if (btn) btn.textContent = '✓';
                });
            });
        }
    }

    async checkNoteStatus() {
        const url = this.extractURL(this.textarea.value);
        if (!url) {
            this.noteStatusEl.style.display = 'none';
            this.importBtn.style.display = 'inline-block';
            this.viewBtn.style.display = 'none';
            this.importNewBtn.style.display = 'none';
            this.existingNoteFile = null;
            this.douyinFooter.style.display = 'none';
            return;
        }
        
        // 抖音链接 → 显示抖音按钮，隐藏通用导入区域
        if (this.isDouyinUrl(url)) {
            this.noteStatusEl.style.display = 'none';
            this.importBtn.style.display = 'none';
            this.viewBtn.style.display = 'none';
            this.importNewBtn.style.display = 'none';
            this.douyinFooter.style.display = '';
            this.douyinVideoBtn.style.display = '';
            this.douyinTextBtn.style.display = '';
            this.existingNoteFile = null;
            return;
        }
        
        // 非抖音链接 → 隐藏抖音按钮
        this.douyinFooter.style.display = 'none';
        
        const existingFile = await this.findExistingNote(url);
        
        if (existingFile) {
            this.existingNoteFile = existingFile;
            this.noteStatusEl.style.display = 'block';
            this.noteStatusEl.empty();
            this.noteStatusEl.createEl('span', { text: '📋 已导入过此笔记', cls: 'laofan-web-import-note-status--exists' });
            const noteLink = this.noteStatusEl.createEl('span', { cls: 'laofan-web-import-note-status-link' });
            noteLink.textContent = existingFile.basename;
            noteLink.addEventListener('click', () => this.openExistingNote());
            
            this.importBtn.style.display = 'none';
            this.viewBtn.style.display = 'inline-block';
            this.importNewBtn.style.display = 'inline-block';
        } else {
            this.existingNoteFile = null;
            this.noteStatusEl.style.display = 'block';
            this.noteStatusEl.empty();
            this.noteStatusEl.createEl('span', { text: '✨ 新笔记，可导入', cls: 'laofan-web-import-note-status--new' });
            
            this.importBtn.style.display = 'inline-block';
            this.viewBtn.style.display = 'none';
            this.importNewBtn.style.display = 'none';
        }
    }

    async findExistingNote(url) {
        const normalizedUrl = url.split('?')[0].replace(/\/$/, '');
        
        for (const file of this.app.vault.getMarkdownFiles()) {
            try {
                const cache = this.app.metadataCache.getFileCache(file);
                if (cache && cache.frontmatter) {
                    const link = cache.frontmatter['链接'] || cache.frontmatter['source'] || cache.frontmatter['url'] || '';
                    if (link) {
                        const normalizedLink = String(link).split('?')[0].replace(/\/$/, '');
                        if (normalizedLink === normalizedUrl) {
                            return file;
                        }
                    }
                }
            } catch (e) {
            }
        }
        return null;
    }

    openExistingNote() {
        if (this.existingNoteFile) {
            this.app.workspace.getLeaf().openFile(this.existingNoteFile);
            this.close();
        }
    }

    async updateDouyinStatus() {
        try {
            const ok = await this.plugin.checkDouyinBackend();
            if (ok) {
                const url = this.plugin.settings.douyinServerUrl;
                this.douyinStatusEl.empty();
                this.douyinStatusEl.createSpan({ text: '🎵 抖音后端：' });
                const link = this.douyinStatusEl.createEl('a', { text: '● 已连接（' + url + '）', cls: 'douyin-status-link', href: url, target: '_blank' });
                this.douyinStatusEl.removeClass('is-disconnected');
            } else {
                this.douyinStatusEl.setText('🎵 抖音后端：● 未连接 — 请运行 python web/app.py');
                this.douyinStatusEl.addClass('is-disconnected');
            }
        } catch (e) {
            this.douyinStatusEl.setText('🎵 抖音后端：● 未连接');
            this.douyinStatusEl.addClass('is-disconnected');
        }
    }

    isDouyinUrl(url) {
        return /https?:\/\/(?:v\.douyin\.com|www\.douyin\.com|www\.iesdouyin\.com|m\.douyin\.com)/i.test(url);
    }

    getFolders() {
        const folders = new Set();
        
        const allFolders = this.app.vault.getAllLoadedFiles()
            .filter(f => f instanceof TFolder && f.path !== '/' && f.path !== '.');
        
        for (const folder of allFolders) {
            const path = folder.path;
            const parts = path.split('/');
            if (parts.length <= 3) {
                folders.add(path);
            }
        }
        
        return Array.from(folders).sort((a, b) => {
            const aParts = a.split('/');
            const bParts = b.split('/');
            for (let i = 0; i < Math.min(aParts.length, bParts.length); i++) {
                if (aParts[i] !== bParts[i]) {
                    return aParts[i].localeCompare(bParts[i], 'zh');
                }
            }
            return aParts.length - bParts.length;
        });
    }

    promptForFolderName() {
        return new Promise((resolve) => {
            const modal = new Modal(this.app);
            modal.titleEl.setText('新建分类');
            
            const input = modal.contentEl.createEl('input', { 
                type: 'text', 
                cls: 'laofan-web-import-input',
                placeholder: '请输入分类名称'
            });
            
            modal.contentEl.createDiv({ cls: 'laofan-web-import-button-row' })
                .createEl('button', { text: '创建', cls: 'laofan-web-import-submit-button' })
                .addEventListener('click', () => {
                    const value = input.value.trim();
                    if (value) {
                        resolve(value);
                    } else {
                        new Notice('请输入分类名称', 2000);
                    }
                    modal.close();
                });
            
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const value = input.value.trim();
                    if (value) {
                        resolve(value);
                    } else {
                        new Notice('请输入分类名称', 2000);
                    }
                    modal.close();
                }
            });
            
            modal.open();
        });
    }

    promptForTagName() {
        return new Promise((resolve) => {
            const modal = new Modal(this.app);
            modal.titleEl.setText('新建标签');
            
            const input = modal.contentEl.createEl('input', { 
                type: 'text', 
                cls: 'laofan-web-import-input',
                placeholder: '请输入标签名称'
            });
            
            modal.contentEl.createDiv({ cls: 'laofan-web-import-button-row' })
                .createEl('button', { text: '添加', cls: 'laofan-web-import-submit-button' })
                .addEventListener('click', () => {
                    const value = input.value.trim();
                    if (value) {
                        resolve(value);
                    } else {
                        new Notice('请输入标签名称', 2000);
                    }
                    modal.close();
                });
            
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const value = input.value.trim();
                    if (value) {
                        resolve(value);
                    } else {
                        new Notice('请输入标签名称', 2000);
                    }
                    modal.close();
                }
            });
            
            modal.open();
        });
    }

    extractURL(text) {
        let match = text.match(/http:\/\/xhslink\.com\/a?o?\/[^\s,，]+/);
        if (match) return match[0];
        match = text.match(/https:\/\/www\.xiaohongshu\.com\/(?:discovery\/item|explore)\/[a-zA-Z0-9]+(?:\?[^\s,，]*)?/);
        if (match) return match[0].replace('/explore/', '/discovery/item/');
        match = text.match(/https?:\/\/[^\s,，]+/);
        if (match) return match[0];
        return null;
    }

    async handleImport() {
        const text = this.textarea.value.trim();
        if (!text) {
            new Notice('请输入分享文本或链接', 2000);
            return;
        }
        
        const url = this.extractURL(text);
        if (!url) {
            new Notice('未找到有效的链接', 2000);
            return;
        }
        
        this.url = url;
        this.statusEl.textContent = '正在导入...';
        
        // === 抖音链接特殊处理 ===
        if (this.isDouyinUrl(url)) {
            await this.handleDouyinImport('full');
            return;
        }
        
        try {
            if (!this.extractedContent) {
                this.statusEl.textContent = '正在提取网页内容...';
                this.extractedContent = await this.plugin.extractWebContent(url);
                if (!this.extractedContent) {
                    new Notice('提取网页内容失败', 2000);
                    return;
                }
            }
            
            if (this.useAI && this.aiResult) {
                if (this.selectedAiTags && this.selectedAiTags.length > 0) {
                    this.aiResult.suggestedTags = this.selectedAiTags;
                } else {
                    this.aiResult.suggestedTags = [];
                }
                
                if (this.selectedAiLinks && this.selectedAiLinks.length > 0) {
                    this.aiResult.relatedNotes = this.selectedAiLinks.map(name => ({
                        name: name,
                        reason: (this.selectedAiLinkReasons && this.selectedAiLinkReasons[name]) || ''
                    }));
                } else {
                    this.aiResult.relatedNotes = [];
                }
                
                this.plugin.aiTotalTokens = (this.plugin.aiTotalTokens || 0) + (this.aiResult._tokens?.total || 0);
                await this.plugin.saveCache();
            }
            
            this.plugin.settings.webImportLastFolder = this.targetFolder;
            await this.plugin.saveSettings();
            
            await this.plugin.createNoteFromURL(url, {
                downloadImages: this.downloadImages,
                useAI: this.useAI,
                targetFolder: this.targetFolder,
                webContent: this.extractedContent,
                aiResult: this.aiResult,
                selectedTag: this.selectedTag
            });
            
            this.close();
        } catch (e) {
            console.error('导入失败:', e);
            new Notice(`导入失败：${e.message}`, 3000);
            this.statusEl.textContent = `导入失败: ${e.message}`;
        }
    }

    async handleDouyinImport(mode) {
        const url = this.extractURL(this.textarea.value.trim());
        if (!url) {
            new Notice('未找到抖音分享链接', 2000);
            return;
        }
        
        // 切换 UI 为处理状态
        this.douyinVideoBtn.style.display = 'none';
        this.douyinTextBtn.style.display = 'none';
        this.douyinCancelBtn.style.display = '';
        this.douyinProgressEl.style.display = 'block';
        this.douyinProgressEl.empty();
        
        const setStep = (text) => {
            this.douyinProgressEl.empty();
            this.douyinProgressEl.createDiv({ text: text, cls: 'laofan-douyin-progress-step' });
        };
        const addStep = (text) => {
            this.douyinProgressEl.createDiv({ text: text, cls: 'laofan-douyin-progress-step' });
        };
        
        try {
            // 1. 检查本地服务
            setStep('🔍 检查本地服务...');
            const isRunning = await this.plugin.checkDouyinBackend();
            if (!isRunning) {
                addStep('❌ 后端服务未启动');
                addStep('💡 请运行: python web/app.py');
                this.douyinCancelBtn.textContent = '关闭';
                return;
            }
            addStep('✅ 后端服务已连接');
            
            // 2. 解析分享链接
             addStep('🔗 解析分享链接...');
             const result = await this.plugin.extractDouyinContent(url, mode);
            addStep('✅ 解析完成');
            
            const s = this.plugin.settings;
            const videoId = result.video_id;
            const attachmentPath = `${s.douyinAttachmentFolder}/${videoId}`;
            
            // 3. 下载无水印视频
            let videoEmbedded = false;
            if (result.content_type === 'video') {
                addStep('📥 下载无水印视频...');
                const videoVaultPath = `${attachmentPath}/video.mp4`;
                if (Platform.isMobile) {
                    videoEmbedded = await this.plugin.downloadDouyinFile(videoVaultPath, (result.out_dir_rel || '') + '/video.mp4');
                } else {
                    const fs = require('fs');
                    const path = require('path');
                    try {
                        const localPath = path.join(result.out_dir, 'video.mp4');
                        await fs.promises.access(localPath);
                        const dir = videoVaultPath.split('/').slice(0, -1).join('/');
                        if (dir && !this.app.vault.getAbstractFileByPath(dir)) await this.app.vault.createFolder(dir);
                        const data = await fs.promises.readFile(localPath);
                        const ab = Uint8Array.from(data).buffer;
                        const existing = this.app.vault.getAbstractFileByPath(videoVaultPath);
                        if (existing instanceof TFile) await this.app.vault.modifyBinary(existing, ab);
                        else await this.app.vault.createBinary(videoVaultPath, ab);
                        videoEmbedded = true;
                    } catch (e) {}
                }
                if (videoEmbedded) {
                    addStep('✅ 视频下载完成');
                } else {
                    addStep('⚠️ 视频文件未找到（可能为图文类型）');
                }
            }
            
            // 下载图片
            const downloadedImages = [];
            if (result.images && result.images.length > 0 && this.downloadImages) {
                addStep(`🖼️ 下载 ${result.images.length} 张图片...`);
                for (const imgRelPath of result.images) {
                    const imgName = imgRelPath.split('/').pop();
                    const imgVaultPath = `${attachmentPath}/${imgName}`;
                    let ok = false;
                    if (Platform.isMobile) {
                        ok = await this.plugin.downloadDouyinFile(imgVaultPath, imgRelPath.replace(/^\//, ''));
                    } else {
                        const fs = require('fs');
                        const path = require('path');
                        try {
                            const localImgPath = path.join(result.out_dir, imgRelPath.replace(/^output\//, ''));
                            await fs.promises.access(localImgPath);
                            const dir = imgVaultPath.split('/').slice(0, -1).join('/');
                            if (dir && !this.app.vault.getAbstractFileByPath(dir)) await this.app.vault.createFolder(dir);
                            const data = await fs.promises.readFile(localImgPath);
                            const ab = Uint8Array.from(data).buffer;
                            const existing = this.app.vault.getAbstractFileByPath(imgVaultPath);
                            if (existing instanceof TFile) await this.app.vault.modifyBinary(existing, ab);
                            else await this.app.vault.createBinary(imgVaultPath, ab);
                            ok = true;
                        } catch (e) {}
                    }
                    if (ok) downloadedImages.push(imgVaultPath);
                }
                addStep(`✅ 已导入 ${downloadedImages.length}/${result.images.length} 张图片`);
            }
            
            // 4. 写入 Obsidian 笔记
            addStep('✍️ 写入 Obsidian 笔记...');
            
            // 构建笔记内容
            const title = (result.title || '').trim() || '无标题';
            const author = (result.author || '').trim() || '未知';
            const text = (result.text || '').trim();
            const lines = [];
            lines.push(`# ${title}`);
            lines.push('');
            
            const hashtags = [];
            const tagRegex = /#([^\s#]+)/g;
            if (title) {
                let m;
                while ((m = tagRegex.exec(title)) !== null) {
                    if (!hashtags.includes(m[1])) hashtags.push(m[1]);
                }
            }
            if (hashtags.length > 0) {
                lines.push(`> ${hashtags.map(t => `#${t}`).join(' ')}`);
                lines.push('');
            }
            
            if (videoEmbedded) {
                const videoVaultPath = `${attachmentPath}/video.mp4`;
                if (s.douyinEmbedVideo) {
                    lines.push(`![[${videoVaultPath}]]`);
                } else {
                    lines.push(`[本地视频](${videoVaultPath})`);
                }
                lines.push('');
            }
            
            for (const imgPath of downloadedImages) {
                lines.push(`![[${imgPath}]]`);
            }
            if (downloadedImages.length > 0) lines.push('');
            
            if (text) {
                lines.push(`## 文案`);
                lines.push('');
                lines.push(text);
                lines.push('');
            }
            
            // 转写文本（仅 full 模式）
            if (mode === 'full' && result.transcription) {
                lines.push(`## 语音转写`);
                lines.push('');
                lines.push(result.transcription);
                lines.push('');
            }
            
            const frontmatter = [
                '---',
                'cssclasses:',
                '  - douyin-capture',
                'type: douyin',
                `douyin_id: "${videoId}"`,
                `author: "${author.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`,
                `source: "${url}"`,
                `captured_at: ${new Date().toISOString()}`,
                'tags:',
                '  - douyin',
                ...hashtags.map(t => `  - ${t.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '')}`),
                '---',
                ''
            ].join('\n');
            
            const noteContent = frontmatter + lines.join('\n');
            
            const now = new Date();
            const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
            const safeTitle = title.replace(/[\\/:*?"<>|\n\r\t#|]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '').trim() || 'untitled';
            const safeAuthor = (author || '未知').substring(0, 24).replace(/[\\/:*?"<>|\n\r\t#|]/g, '');
            const noteName = `${dateStr}-${safeAuthor}-${safeTitle}`.substring(0, 72);
            
            const targetFolder = this.targetFolder || s.douyinNoteFolder;
            const notePath = `${targetFolder}/${noteName}.md`;
            
            if (!this.app.vault.getAbstractFileByPath(targetFolder)) {
                await this.app.vault.createFolder(targetFolder);
            }
            
            let finalPath = notePath;
            let counter = 2;
            while (this.app.vault.getAbstractFileByPath(finalPath)) {
                finalPath = `${targetFolder}/${noteName}-${counter}.md`;
                counter++;
            }
            
            const file = await this.app.vault.create(finalPath, noteContent);
            addStep(`✅ 笔记已创建: ${noteName}`);
            this.close();
            if (s.douyinOpenNoteAfterCreate) {
                await this.app.workspace.getLeaf().openFile(file);
            }
        } catch (e) {
            console.error('抖音导入失败:', e);
            addStep(`❌ 失败: ${e.message}`);
            new Notice(`抖音导入失败：${e.message}`, 3000);
        } finally {
            this.douyinCancelBtn.textContent = '关闭';
        }
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
        contentEl.removeClass('laofan-web-import-modal');
        // 清理全局监听器
        if (this._folderCloseHandler) {
            document.removeEventListener('click', this._folderCloseHandler);
            this._folderCloseHandler = null;
        }
    }
}

// 批量删除确认对话框
class BatchDeleteModal extends Modal {
    constructor(app, count, onConfirm) {
        super(app);
        this.count = count;
        this.onConfirm = onConfirm;
        this.userAction = null;
    }

    onOpen() {
        const { contentEl, titleEl } = this;
        titleEl.setText('⚠️ 批量删除确认');
        
        const messageEl = contentEl.createDiv();
        messageEl.style.marginBottom = '20px';
        messageEl.innerHTML = `确定要删除选中的 <strong>${this.count}</strong> 篇笔记吗？<br><br><em>删除项将移到笔记库的 .trash 文件夹。</em>`;
        
        const buttonContainer = contentEl.createDiv();
        buttonContainer.style.display = 'flex';
        buttonContainer.style.justifyContent = 'flex-end';
        buttonContainer.style.gap = '10px';
        buttonContainer.style.marginTop = '20px';
        
        const cancelBtn = buttonContainer.createEl('button', {
            text: '取消',
            cls: 'mod-cta'
        });
        cancelBtn.addEventListener('click', () => {
            this.userAction = 'cancel';
            this.close();
        });
        
        const confirmBtn = buttonContainer.createEl('button', {
            text: '确认删除',
            cls: 'mod-cta mod-warning'
        });
        confirmBtn.addEventListener('click', () => {
            this.userAction = 'confirm';
            this.close();
        });
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
        if (this.userAction === 'confirm' && this.onConfirm) {
            this.onConfirm();
        }
    }
}

// ============ AI 生成标识：批量回填确认 ============
class AiBackfillModal extends Modal {
    constructor(app, count, onConfirm) {
        super(app);
        this.count = count;
        this.onConfirm = onConfirm;
        this.userAction = null;
    }

    onOpen() {
        const { contentEl, titleEl } = this;
        titleEl.setText('AI 标识 · 批量标记');
        const messageEl = contentEl.createDiv();
        messageEl.style.marginBottom = '20px';
        messageEl.innerHTML = `检测到 <strong>${this.count}</strong> 篇疑似 AI 生成的笔记（frontmatter 含 sources / 提取时间 / generated_by / llm_wiki_folder）。<br><br><em>将为它们写入 <code>ai: true</code>，不改动正文；之后可右键单独取消。</em>`;
        const buttonContainer = contentEl.createDiv();
        buttonContainer.style.display = 'flex';
        buttonContainer.style.justifyContent = 'flex-end';
        buttonContainer.style.gap = '10px';
        const cancelBtn = buttonContainer.createEl('button', { text: '取消', cls: 'mod-cta' });
        cancelBtn.addEventListener('click', () => { this.userAction = 'cancel'; this.close(); });
        const confirmBtn = buttonContainer.createEl('button', { text: '批量标记', cls: 'mod-cta' });
        confirmBtn.addEventListener('click', () => { this.userAction = 'confirm'; this.close(); });
    }

    onClose() {
        this.contentEl.empty();
        if (this.userAction === 'confirm' && this.onConfirm) this.onConfirm();
    }
}

// ============ 文件清理（扫描未引用附件 + 空文件夹）============
class FileCleanupModal extends Modal {
    constructor(app, plugin) {
        super(app);
        this.plugin = plugin;
        this.unusedFiles = [];      // 未引用附件
        this.emptyFolders = [];     // 空文件夹
        this.selectedFiles = new Set();
        this.selectedFolders = new Set();
        this.scanning = false;
    }

    onOpen() {
        const { contentEl, titleEl } = this;
        titleEl.setText('🧹 文件清理');
        contentEl.addClass('laofan-cleanup-modal');

        // 容器
        const container = contentEl.createDiv('laofan-cleanup-container');

        // 扫描按钮
        const scanBtn = container.createEl('button', { cls: 'laofan-cleanup-scan-btn' });
        scanBtn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg> 开始扫描`;
        scanBtn.addEventListener('click', () => this.startScan(scanBtn));

        // 结果显示区
        this.resultArea = container.createDiv('laofan-cleanup-results');
        this.resultArea.innerHTML = '<div class="laofan-cleanup-placeholder">点击"开始扫描"检测未引用的附件文件和空文件夹</div>';

        // 底部操作栏
        const footer = container.createDiv('laofan-cleanup-footer');
        this.deleteBtn = footer.createEl('button', {
            cls: 'mod-cta mod-warning',
            text: '删除选中'
        });
        this.deleteBtn.style.display = 'none';
        this.deleteBtn.addEventListener('click', () => this.confirmDelete());

        this.statusText = footer.createDiv('laofan-cleanup-status');

        // 自动开始扫描
        setTimeout(() => this.startScan(scanBtn), 100);
    }

    async startScan(btn) {
        if (this.scanning) return;
        this.scanning = true;
        btn.disabled = true;
        btn.textContent = '扫描中...';
        this.resultArea.innerHTML = '<div class="laofan-cleanup-loading">🔍 正在扫描 vault 中...</div>';
        this.deleteBtn.style.display = 'none';

        try {
            // 并行扫描
            const [attachResult, emptyFolders] = await Promise.all([
                this.scanUnusedAttachments(),
                this.scanEmptyFolders(),
            ]);
            this.unusedFiles = attachResult.unused;
            this._attachTotal = attachResult.total;
            this._attachReferenced = attachResult.referenced;
            this.emptyFolders = emptyFolders;
            this.selectedFiles.clear();
            this.selectedFolders.clear();
            this.renderResults();
        } catch (e) {
            this.resultArea.empty();
            this.resultArea.createDiv({ cls: "laofan-cleanup-error", text: "扫描出错: " + e.message });
            console.error('[Laofan] 清理扫描失败:', e);
        } finally {
            this.scanning = false;
            btn.disabled = false;
            btn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg> 重新扫描`;
        }
    }

    /** 扫描未引用的附件文件 */
    async scanUnusedAttachments() {
        // 附件扩展名（包括常见的图片/音视频/文档/文本）
        const ATTACHMENT_EXTS = ['png','jpg','jpeg','gif','svg','webp','bmp','ico','mp4','mp3','wav','flac','ogg','pdf','zip','rar','7z','doc','docx','xls','xlsx','ppt','pptx','txt','log','csv','json','xml','yaml','yml','epub','mobi','ttf','otf','woff'];

        const referencedPaths = this.plugin.getReferencedPaths();
        if (!referencedPaths) throw new Error('笔记索引尚未就绪，请稍后重新扫描');

        const unused = [];
        let totalAttachments = 0;
        let referencedCount = 0;
        for (const file of this.app.vault.getFiles()) {
            if (!ATTACHMENT_EXTS.includes(file.extension.toLowerCase())) continue;
            if (this.plugin.isCleanupExcluded(file.path)) continue;
            totalAttachments++;
            if (referencedPaths.has(file.path)) referencedCount++;
            else unused.push(file);
        }
        return { unused, total: totalAttachments, referenced: referencedCount };
    }

    /** 扫描空文件夹 */
    async scanEmptyFolders() {
        const emptyFolders = [];
        const allFolders = this.app.vault.getAllFolders();
        for (const folder of allFolders) {
            // 根目录跳过
            if (folder.isRoot()) continue;
            if (this.plugin.isCleanupExcluded(folder.path)) continue;
            if (await this.plugin.isEmptyFolder(folder)) emptyFolders.push(folder);
        }
        return emptyFolders;
    }

    renderResults() {
        const { unusedFiles, emptyFolders } = this;
        this.resultArea.empty();

        if (unusedFiles.length === 0 && emptyFolders.length === 0) {
            this.resultArea.innerHTML = '<div class="laofan-cleanup-clean">✅ 没有发现未引用附件或空文件夹，vault 很整洁！</div>';
            this.deleteBtn.style.display = 'none';
            this.statusText.textContent = '';
            return;
        }

        // 统计信息
        const unreferencedSize = unusedFiles.reduce((s, f) => s + (f.stat?.size || 0), 0);
        const allSize = this._attachTotal > 0
            ? (unreferencedSize + (this._attachReferenced || 0) * 100) // 近似，实际用不上
            : 0;
        const sizeStr = (bytes) => bytes > 1024 * 1024
            ? (bytes / 1024 / 1024).toFixed(1) + ' MB'
            : (bytes / 1024).toFixed(1) + ' KB';
        const unreferencedSizeStr = sizeStr(unreferencedSize);

        // 附件统计
        const attachTotal = this._attachTotal || 0;
        const attachReferenced = this._attachReferenced || 0;
        const attachUnreferenced = unusedFiles.length;
        const attachPct = attachTotal > 0 ? Math.round(attachReferenced / attachTotal * 100) : 0;

        // 当前排除的文件夹
        const excludeFolders = this.plugin.settings.cleanupExcludeFolders || [];

        const summary = this.resultArea.createDiv('laofan-cleanup-summary');
        summary.innerHTML = `
            <strong>扫描结果</strong><br>
            🗂️ 附件总计: <strong>${attachTotal}</strong> 个
            <br>　　✅ 已引用: ${attachReferenced} 个（${attachPct}%）
            <br>　　❌ 未引用: <strong style="color:${attachUnreferenced > 0 ? '#ef4444' : '#22c55e'}">${attachUnreferenced}</strong> 个 ｜ ${unreferencedSizeStr}
            <br>📂 空文件夹: ${emptyFolders.length} 个
            ${excludeFolders.length > 0 ? `<br><span style="font-size:11px;color:#94a3b8;">⛔ 已排除文件夹: ${excludeFolders.join('、')} <a class="laofan-cleanup-manage-exclude" style="cursor:pointer;color:#3b82f6;text-decoration:underline;">⚙ 管理</a></span>` : ''}
        `;

        // "⚙ 管理"排除文件夹 → 打开插件设置
        const manageLink = summary.querySelector('.laofan-cleanup-manage-exclude');
        if (manageLink) {
            manageLink.addEventListener('click', (e) => {
                e.stopPropagation();
                this.app.setting.open();
                setTimeout(() => {
                    try {
                        this.app.setting.openTabById('laofan');
                    } catch(e) {
                        this.app.commands.executeCommandById('app:open-settings');
                    }
                }, 50);
            });
        }

        // 未引用附件列表
        if (unusedFiles.length > 0) {
            const section = this.resultArea.createDiv('laofan-cleanup-section');
            // 标题行 + 本区域的全选按钮（同一行）
            const titleRow = section.createDiv('laofan-cleanup-title-row');
            titleRow.createDiv('laofan-cleanup-section-title').textContent = `🗑️ 未引用附件（${unusedFiles.length}）`;
            const selBtn1 = titleRow.createEl('button', {
                cls: 'laofan-cleanup-select-all',
                text: '☐ 全选'
            });
            selBtn1.addEventListener('click', () => {
                const allSel = this.selectedFiles.size === unusedFiles.length;
                if (allSel) {
                    this.selectedFiles.clear();
                    selBtn1.textContent = '☐ 全选';
                } else {
                    unusedFiles.forEach(f => this.selectedFiles.add(f.path));
                    selBtn1.textContent = '☑ 全选';
                }
                this.updateUI();
            });
            const list = section.createDiv('laofan-cleanup-list');
            unusedFiles.forEach(f => {
                const item = list.createDiv('laofan-cleanup-item');
                const folder = f.parent?.path || '';
                item.createSpan({ cls: 'laofan-cleanup-checkbox', text: this.selectedFiles.has(f.path) ? '☑' : '☐' });
                item.createSpan({ cls: 'laofan-cleanup-name laofan-cleanup-clickable', text: f.path, attr: { title: '点击打开' } });
                item.createSpan({ cls: 'laofan-cleanup-size', text: this.formatSize(f.stat?.size || 0) });
                if (folder && !excludeFolders.includes(folder)) {
                    item.createSpan({ cls: 'laofan-cleanup-exclude-btn', text: '⛔', attr: { title: '排除此文件夹 ' + folder } });
                }
                // 点击名称跳转到文件
                item.querySelector('.laofan-cleanup-clickable').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.app.internalPlugins.plugins['file-explorer'].instance.revealInFolder(f.path);
                });
                // 排除按钮
                const excludeBtn = item.querySelector('.laofan-cleanup-exclude-btn');
                if (excludeBtn) {
                    excludeBtn.addEventListener('click', async (e) => {
                        e.stopPropagation();
                        const current = this.plugin.settings.cleanupExcludeFolders || [];
                        if (!current.includes(folder)) {
                            this.plugin.settings.cleanupExcludeFolders = [...current, folder];
                            await this.plugin.saveSettings();
                            // 重新扫描
                            const scanBtn = this.contentEl?.querySelector('.laofan-cleanup-scan-btn');
                            if (scanBtn) this.startScan(scanBtn);
                        }
                    });
                }
                // 点击整行勾选/取消
                item.addEventListener('click', () => {
                    if (this.selectedFiles.has(f.path)) {
                        this.selectedFiles.delete(f.path);
                        item.querySelector('.laofan-cleanup-checkbox').textContent = '☐';
                    } else {
                        this.selectedFiles.add(f.path);
                        item.querySelector('.laofan-cleanup-checkbox').textContent = '☑';
                    }
                    this.updateUI();
                });
            });
        }

        // 空文件夹列表
        if (emptyFolders.length > 0) {
            const section = this.resultArea.createDiv('laofan-cleanup-section');
            const titleRow2 = section.createDiv('laofan-cleanup-title-row');
            titleRow2.createDiv('laofan-cleanup-section-title').textContent = `📂 空文件夹（${emptyFolders.length}）`;
            const selBtn2 = titleRow2.createEl('button', {
                cls: 'laofan-cleanup-select-all',
                text: '☐ 全选'
            });
            selBtn2.addEventListener('click', () => {
                const allSel = this.selectedFolders.size === emptyFolders.length;
                if (allSel) {
                    this.selectedFolders.clear();
                    selBtn2.textContent = '☐ 全选';
                } else {
                    emptyFolders.forEach(f => this.selectedFolders.add(f.path));
                    selBtn2.textContent = '☑ 全选';
                }
                this.updateUI();
            });
            const list = section.createDiv('laofan-cleanup-list');
            emptyFolders.forEach(f => {
                const item = list.createDiv('laofan-cleanup-item');
                item.createSpan({ cls: 'laofan-cleanup-checkbox', text: this.selectedFolders.has(f.path) ? '☑' : '☐' });
                item.createSpan({ cls: 'laofan-cleanup-name laofan-cleanup-clickable', text: f.path, attr: { title: '点击定位' } });
                // 点击名称跳转到目录
                item.querySelector('.laofan-cleanup-clickable').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.app.internalPlugins.plugins['file-explorer'].instance.revealInFolder(f.path);
                });
                // 点击整行勾选/取消
                item.addEventListener('click', () => {
                    if (this.selectedFolders.has(f.path)) {
                        this.selectedFolders.delete(f.path);
                        item.querySelector('.laofan-cleanup-checkbox').textContent = '☐';
                    } else {
                        this.selectedFolders.add(f.path);
                        item.querySelector('.laofan-cleanup-checkbox').textContent = '☑';
                    }
                    this.updateUI();
                });
            });
        }

        this.updateUI();
    }

    updateUI() {
        const total = this.selectedFiles.size + this.selectedFolders.size;
        if (total > 0) {
            this.deleteBtn.style.display = 'inline-flex';
            this.deleteBtn.textContent = `删除选中（${total}）`;
            this.statusText.textContent = `已选 ${total} 项`;
        } else {
            this.deleteBtn.style.display = 'none';
            this.statusText.textContent = '点击项目选择要删除的项';
        }
        // 同步所有勾选框显示
        this.resultArea.querySelectorAll('.laofan-cleanup-item').forEach(item => {
            const nameEl = item.querySelector('.laofan-cleanup-name');
            const checkbox = item.querySelector('.laofan-cleanup-checkbox');
            if (!nameEl || !checkbox) return;
            const path = nameEl.textContent;
            checkbox.textContent = (this.selectedFiles.has(path) || this.selectedFolders.has(path)) ? '☑' : '☐';
        });
        // 同步全选按钮文字
        const allBtn = this.resultArea.querySelector('.laofan-cleanup-select-all');
        if (allBtn) {
            const allCount = (this.unusedFiles?.length || 0) + (this.emptyFolders?.length || 0);
            allBtn.textContent = (total === allCount && allCount > 0) ? '☑ 全选' : '☐ 全选';
        }
    }

    async confirmDelete() {
        const files = this.unusedFiles.filter(file => this.selectedFiles.has(file.path))
            .map(file => ({ file, path: file.path, mtime: file.stat?.mtime, size: file.stat?.size }));
        const folders = this.emptyFolders.filter(folder => this.selectedFolders.has(folder.path))
            .map(folder => ({ folder, path: folder.path }));
        const total = files.length + folders.length;
        if (total === 0) return;

        // 确认弹窗
        const confirmModal = new Modal(this.app);
        confirmModal.titleEl.setText('⚠️ 确认删除');
        const msg = confirmModal.contentEl.createDiv();
        msg.style.padding = '10px 0';
        msg.innerHTML = `确定要删除选中的 <strong>${total}</strong> 项吗？<br><br>
            <em style="color:#94a3b8">符合清理条件的项目将移到笔记库的 .trash 文件夹。</em>`;
        const btnContainer = msg.createDiv({ cls: 'laofan-cleanup-confirm-btns' });

        const cancelBtn = btnContainer.createEl('button', { text: '取消', cls: 'mod-cta' });
        cancelBtn.addEventListener('click', () => confirmModal.close());

        const confirmBtn = btnContainer.createEl('button', { text: `删除 ${total} 项`, cls: 'mod-cta mod-warning' });
        confirmBtn.addEventListener('click', async () => {
            confirmBtn.disabled = true;
            confirmBtn.textContent = '删除中...';
            try {
                let deleted = 0;
                for (const entry of files) {
                    const { file, path, mtime, size } = entry;
                    const references = this.plugin.getReferencedPaths();
                    if (!references || references.has(path) || this.plugin.isCleanupExcluded(path)) continue;
                    if (this.app.vault.getAbstractFileByPath(path) !== file || file.stat?.mtime !== mtime || file.stat?.size !== size) continue;
                    if (await this.plugin.trashFile(file)) deleted++;
                }
                for (const { folder, path } of folders) {
                    if (this.plugin.isCleanupExcluded(path) || this.app.vault.getAbstractFileByPath(path) !== folder) continue;
                    if (await this.plugin.isEmptyFolder(folder) && await this.plugin.trashFile(folder)) deleted++;
                }
                new Notice(`已移入回收站 ${deleted} 项，跳过或失败 ${total - deleted} 项`);
                confirmModal.close();
                // 重新扫描
                const scanBtn = this.contentEl?.querySelector('.laofan-cleanup-scan-btn');
                if (scanBtn) this.startScan(scanBtn);
            } catch (e) {
                new Notice('删除出错');
                console.error(e);
            }
        });
        confirmModal.open();
    }

    formatSize(bytes) {
        if (!bytes) return '0 B';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1024 / 1024).toFixed(1) + ' MB';
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}

// ============ 知识仪表盘弹窗（新增）============
class DashboardModal extends Modal {
    constructor(app, plugin) {
        super(app);
        this.plugin = plugin;
    }

    async onOpen() {
        const { contentEl, titleEl } = this;
        titleEl.setText('📊 知识仪表盘');
        contentEl.addClass('laofan-dashboard');

        const container = contentEl.createDiv('laofan-dashboard-container');

        // 使用预加载缓存（若存在），否则实时收集
        const data = this.plugin._dashboardData || await this.collectData();
        this.renderCards(container, data);
        this.renderHeatmap(container, data);
        this.renderInsights(container, data);
    }

    async collectData() {
        const mdFiles = this.app.vault.getMarkdownFiles();
        const now = Date.now();
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        // 基础统计
        const totalNotes = mdFiles.length;
        let thisMonthCount = 0;
        let todayActiveCount = 0;
        let totalSize = 0;
        const dailyActivity = {}; // { 'YYYY-MM-DD': count }
        const folderActivity = {}; // { folderPath: lastMtime }
        const recentFiles = [];    // { path, name, mtime }

        // 收件箱统计
        let inboxCount = 0;
        let inboxOldCount = 0;
        const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

        // 写作时段分布
        const timeSlots = { morning: 0, afternoon: 0, evening: 0, night: 0 }; // 早上6-12, 下午12-18, 晚上18-24, 凌晨0-6

        // 无标签笔记（超30天未修改）
        const noTagOldList = [];

        // 最长闲置笔记 & 文件级联
        const staleList = [];

        // 收件箱最旧笔记
        const inboxStaleList = [];

        // 收集文件元数据
        for (const f of mdFiles) {
            const mtime = f.stat.mtime;
            const ctime = f.stat.ctime;
            const size = f.stat.size || 0;

            totalSize += size;

            // 本月新增
            const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
            if (ctime > monthAgo) thisMonthCount++;

            // 今日活跃
            if (mtime >= todayStart.getTime()) todayActiveCount++;

            // 写作时段分布（按修改时间的小时）
            const hour = new Date(mtime).getHours();
            if (hour >= 6 && hour < 12) timeSlots.morning++;
            else if (hour >= 12 && hour < 18) timeSlots.afternoon++;
            else if (hour >= 18) timeSlots.evening++;
            else timeSlots.night++;

            // 每日活跃分布
            const d = new Date(mtime);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            dailyActivity[key] = (dailyActivity[key] || 0) + 1;

            // 文件夹活跃
            const parentPath = f.parent?.path || '/';
            if (!folderActivity[parentPath] || mtime > folderActivity[parentPath]) {
                folderActivity[parentPath] = mtime;
            }

            // 收件箱笔记
            if (f.path.startsWith('1-收件箱/') || f.path.startsWith('Inbox/') || f.path.startsWith('收件箱/')) {
                inboxCount++;
                if (ctime < thirtyDaysAgo) inboxOldCount++;
                inboxStaleList.push({ name: f.name.replace(/\.md$/, ''), mtime });
            }

            // 最长闲置笔记（收集所有，循环后排TOP3）
            const idleDays = Math.floor((now - mtime) / (24 * 60 * 60 * 1000));
            staleList.push({ name: f.name.replace(/\.md$/, ''), days: idleDays });

            // 无标签笔记检测（超30天未修改，且没有任何标签）
            if (idleDays > 30) {
                const cache = this.app.metadataCache.getFileCache(f);
                if (cache) {
                    const hasTag = (cache.tags && cache.tags.length > 0) || (cache.frontmatter?.tags && cache.frontmatter.tags.length > 0);
                    if (!hasTag) {
                        noTagOldList.push({ name: f.name.replace(/\.md$/, ''), days: idleDays, path: f.path });
                    }
                }
            }

            // 最近修改（收集所有用于排序）
            recentFiles.push({
                path: f.path,
                name: f.name.replace(/\.md$/, ''),
                mtime
            });
        }

        // 最长闲置 TOP 3
        staleList.sort((a, b) => b.days - a.days);
        const topStale = staleList.slice(0, 3);

        // 收件箱最旧 3 篇
        inboxStaleList.sort((a, b) => a.mtime - b.mtime);
        const topInboxStale = inboxStaleList.slice(0, 3).map(f => ({ ...f, daysAgo: Math.floor((now - f.mtime) / (24 * 60 * 60 * 1000)) }));

        // 总双链数 & 孤立笔记
        const resolvedLinks = this.app.metadataCache.resolvedLinks || {};
        let totalLinks = 0;
        const linkedPaths = new Set();
        for (const links of Object.values(resolvedLinks)) {
            for (const linkPath of Object.keys(links)) {
                linkedPaths.add(linkPath);
                totalLinks++;
            }
        }
        const orphanFilesList = [];
        for (const f of mdFiles) {
            if (linkedPaths.has(f.path)) continue;
            const fileCache = this.app.metadataCache.getFileCache(f);
            const fmTags = fileCache?.frontmatter?.tags || [];
            const tagsStr = Array.isArray(fmTags) ? fmTags.join(' ') : String(fmTags || '');
            if (tagsStr.trim()) continue;
            orphanFilesList.push({ path: f.path, name: f.name.replace(/\.md$/, '') });
        }
        const orphanCount = orphanFilesList.length;
        const orphanFiles = orphanFilesList.slice(0, 3);

        // 最近 3 篇修改
        recentFiles.sort((a, b) => b.mtime - a.mtime);
        const topRecent = recentFiles.slice(0, 3).map(f => ({
            ...f,
            daysAgo: Math.floor((now - f.mtime) / (24 * 60 * 60 * 1000))
        }));

        // 最常看笔记
        const viewCounts = this.plugin.viewCounts || {};
        let topNote = '—';
        let topCount = 0;
        for (const [path, count] of Object.entries(viewCounts)) {
            if (count > topCount) { topCount = count; topNote = path; }
        }
        // 只保留文件名
        if (topNote !== '—') {
            const parts = topNote.split('/');
            topNote = parts[parts.length - 1].replace(/\.md$/, '');
        }

        // 最近活跃的 3 个文件夹
        const sortedFolders = Object.entries(folderActivity)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([path]) => path || '根目录');

        // 标签云 TOP 12
        const tagCloud = [];
        const tagCounts = this.plugin._tagCounts || {};
        for (const [tag, count] of Object.entries(tagCounts)) {
            tagCloud.push({ tag, count });
        }
        tagCloud.sort((a, b) => b.count - a.count);
        const topTags = tagCloud.slice(0, 5);

        // 插件列表（直接读文件系统，绕过 vault API）
        let pluginList = [];
        let allPlugins = [];
        try {
            const adapter = this.app.vault.adapter;
            const basePath = (await adapter.exists('.obsidian/community-plugins.json'))
                ? '.obsidian' : '';
            if (basePath) {
                // 已启用的插件
                const content = await adapter.read('.obsidian/community-plugins.json');
                pluginList = JSON.parse(content);
                // 所有已安装的插件（列出 plugins 目录）
                const entries = await adapter.list('.obsidian/plugins');
                allPlugins = entries.folders
                    ? entries.folders.map(f => f.replace(/^.*[\\/]/, ''))
                    : [];
            }
        } catch (e) {
            console.warn('[Dashboard] 读取插件列表失败:', e);
        }
        const disabledCount = allPlugins.length - pluginList.length;

        return { totalNotes, totalSize, thisMonthCount, todayActiveCount, totalLinks, topNote, topCount, dailyActivity, inboxCount, inboxOldCount, recentFolders: sortedFolders, topRecent, topTags, orphanCount, orphanFiles, topStale, topInboxStale, timeSlots, noTagOldList: noTagOldList.slice(0, 5), pluginList, disabledCount };
    }

    renderCards(container, data) {
        const cardsWrap = container.createDiv('laofan-dashboard-cards');
        const cards = [
            { label: '📚 总笔记', value: `${data.totalNotes} 篇` },
            { label: '📥 本月新增', value: `${data.thisMonthCount} 篇` },
            { label: '🔥 今日活跃', value: `${data.todayActiveCount} 篇` },
            { label: '🔗 总双链数', value: `${data.totalLinks} 条` }
        ];
        for (const c of cards) {
            const card = cardsWrap.createDiv('laofan-dashboard-card');
            card.createDiv('laofan-dashboard-card-label').textContent = c.label;
            card.createDiv('laofan-dashboard-card-value').textContent = c.value;
        }
    }

    renderHeatmap(container, data) {
        const section = container.createDiv('laofan-dashboard-section');
        section.createDiv('laofan-dashboard-section-title').textContent = '🔥 最近 365 天活跃热力图';

        const heatmap = section.createDiv('laofan-dashboard-heatmap');

        // 构建 7x53 网格
        const today = new Date();
        const dayLabels = ['', '一', '', '三', '', '五', ''];

        // 生成 past 365 days
        const days = [];
        for (let i = 364; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            days.push({ date: d, key, count: data.dailyActivity[key] || 0 });
        }

        // 找到最大值
        const maxCount = Math.max(1, ...days.map(d => d.count));

        // 月份标签
        const months = [];
        let lastMonth = -1;
        for (const day of days) {
            const m = day.date.getMonth();
            if (m !== lastMonth) {
                months.push({ month: m, index: days.indexOf(day) });
                lastMonth = m;
            }
        }

        const table = heatmap.createEl('table', { cls: 'laofan-heatmap-table' });

        // 表头：月份
        const headerRow = table.createEl('tr');
        headerRow.createEl('td', { cls: 'laofan-heatmap-label' }).textContent = '';
        let colIdx = 0;
        for (let w = 0; w < 53; w++) {
            const td = headerRow.createEl('td', { cls: 'laofan-heatmap-cell laofan-heatmap-month-label' });
            // 找第 w 周周三的月份
            const wedIdx = w * 7 + 3;
            if (wedIdx < days.length) {
                const m = days[wedIdx].date.getMonth();
                const monthNames = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
                // 显示月份条件：是当月第一天跨入的周，且月份跟上个不同
                if (w === 0 || (wedIdx > 0 && days[wedIdx].date.getMonth() !== days[wedIdx - 7].date.getMonth())) {
                    td.textContent = monthNames[m];
                    td.style.textAlign = 'left';
                }
            }
        }

        // 7 行（周一到周日）
        const isMobile = this.app.isMobile;
        // 创建自定义 tooltip
        const tooltip = heatmap.createDiv('laofan-heatmap-tooltip');
        tooltip.style.display = 'none';
        let activeTooltipCell = null;

        const showTooltip = (td, day, e) => {
            const text = `${day.date.getMonth() + 1}月${day.date.getDate()}日 · ${day.count} 次编辑`;
            tooltip.textContent = text;

            // 定位：相对于 heatmap 容器
            const heatmapRect = heatmap.getBoundingClientRect();
            const cellRect = td.getBoundingClientRect();
            const relativeLeft = cellRect.left - heatmapRect.left;
            const relativeTop = cellRect.top - heatmapRect.top;

            // 计算 tooltip 宽高（先显示再测量）
            tooltip.style.display = 'block';
            const tipW = tooltip.offsetWidth || 120;
            const tipH = tooltip.offsetHeight || 24;

            // 水平：尽量居中，不出左右边界
            let left = relativeLeft + cellRect.width / 2 - tipW / 2;
            const heatmapW = heatmap.offsetWidth;
            if (left < 4) left = 4;
            if (left + tipW > heatmapW - 4) left = heatmapW - tipW - 4;

            // 垂直：在格子下方，如果下方不够则在上方
            let top = relativeTop + cellRect.height + 4;
            if (top + tipH > heatmap.offsetHeight - 4) {
                top = relativeTop - tipH - 4;
            }

            tooltip.style.left = left + 'px';
            tooltip.style.top = top + 'px';
        };

        const hideTooltip = () => {
            tooltip.style.display = 'none';
            if (activeTooltipCell) {
                activeTooltipCell.style.outline = 'none';
                activeTooltipCell = null;
            }
        };

        for (let row = 0; row < 7; row++) {
            const tr = table.createEl('tr');
            // 星期标签
            const labelTd = tr.createEl('td', { cls: 'laofan-heatmap-label' });
            labelTd.textContent = ['', '一', '', '三', '', '五', ''][row];

            for (let col = 0; col < 53; col++) {
                const dayIdx = col * 7 + row;
                const td = tr.createEl('td', { cls: 'laofan-heatmap-cell' });
                if (dayIdx < days.length) {
                    const day = days[dayIdx];
                    // 忽略未来的日期
                    if (day.date > today) { continue; }
                    const intensity = Math.min(4, Math.floor((day.count / maxCount) * 5));
                    td.addClass(`laofan-heatmap-level-${intensity}`);

                    if (isMobile) {
                        // 手机：点击切换
                        td.addEventListener('click', (e) => {
                            e.stopPropagation();
                            if (activeTooltipCell === td) {
                                hideTooltip();
                            } else {
                                hideTooltip();
                                showTooltip(td, day, e);
                                td.style.outline = '2px solid var(--interactive-accent)';
                                td.style.outlineOffset = '1px';
                                activeTooltipCell = td;
                            }
                        });
                    } else {
                        // PC：hover 显示
                        td.addEventListener('mouseenter', (e) => showTooltip(td, day, e));
                        td.addEventListener('mousemove', (e) => {
                            // 鼠标移动时更新位置（只有显示时才更新）
                            if (tooltip.style.display !== 'none') {
                                const heatmapRect = heatmap.getBoundingClientRect();
                                const cellRect = td.getBoundingClientRect();
                                const relativeLeft = cellRect.left - heatmapRect.left;
                                const relativeTop = cellRect.top - heatmapRect.top;
                                const tipW = tooltip.offsetWidth || 120;
                                const tipH = tooltip.offsetHeight || 24;
                                let left = relativeLeft + cellRect.width / 2 - tipW / 2;
                                const heatmapW = heatmap.offsetWidth;
                                if (left < 4) left = 4;
                                if (left + tipW > heatmapW - 4) left = heatmapW - tipW - 4;
                                let top = relativeTop + cellRect.height + 4;
                                if (top + tipH > heatmap.offsetHeight - 4) top = relativeTop - tipH - 4;
                                tooltip.style.left = left + 'px';
                                tooltip.style.top = top + 'px';
                            }
                        });
                        td.addEventListener('mouseleave', hideTooltip);
                        // 点击也显示（PC 点击保持显示，点击其他位置才隐藏）
                        td.addEventListener('click', (e) => {
                            e.stopPropagation();
                            if (activeTooltipCell === td) {
                                hideTooltip();
                            } else {
                                hideTooltip();
                                showTooltip(td, day, e);
                                td.style.outline = '2px solid var(--interactive-accent)';
                                td.style.outlineOffset = '1px';
                                activeTooltipCell = td;
                            }
                        });
                    }
                }
            }
        }

        // 点击热力图空白区域隐藏 tooltip
        heatmap.addEventListener('click', (e) => {
            if (!e.target.closest('.laofan-heatmap-cell')) {
                hideTooltip();
            }
        });

        // 图例
        const legend = heatmap.createDiv('laofan-heatmap-legend');
        legend.createSpan({ text: '少' });
        for (let i = 0; i <= 4; i++) {
            const sq = legend.createSpan({ cls: `laofan-heatmap-level-${i}` });
            sq.style.display = 'inline-block';
            sq.style.width = '12px';
            sq.style.height = '12px';
            sq.style.borderRadius = '2px';
        }
        legend.createSpan({ text: '多' });
    }

    renderInsights(container, data) {
        const section = container.createDiv('laofan-dashboard-section');
        section.createDiv('laofan-dashboard-section-title').textContent = '💡 洞察';

        const insightGrid = section.createDiv('laofan-dashboard-insights');

        // 1. 写作时段分布（放在第一个，最直观）
        const timeCard = insightGrid.createDiv('laofan-dashboard-insight-card');
        const timeIcon = timeCard.createDiv('laofan-dashboard-insight-icon');
        timeIcon.textContent = '⏰';
        const timeBody = timeCard.createDiv('laofan-dashboard-insight-body');
        timeBody.createDiv('laofan-dashboard-insight-label').textContent = '写作时段分布';
        const ts = data.timeSlots || { morning: 0, afternoon: 0, evening: 0, night: 0 };
        const totalPeriod = ts.morning + ts.afternoon + ts.evening + ts.night || 1;
        const periods = [
            { label: '🌅 早上 6-12', value: ts.morning, pct: Math.round(ts.morning / totalPeriod * 100) },
            { label: '☀️ 下午 12-18', value: ts.afternoon, pct: Math.round(ts.afternoon / totalPeriod * 100) },
            { label: '🌆 晚上 18-24', value: ts.evening, pct: Math.round(ts.evening / totalPeriod * 100) },
            { label: '🌙 凌晨 0-6', value: ts.night, pct: Math.round(ts.night / totalPeriod * 100) },
        ];
        for (const p of periods) {
            const row = timeBody.createDiv('laofan-dashboard-time-row');
            row.createSpan({ text: p.label, cls: 'laofan-dashboard-time-label' });
            const barWrap = row.createDiv('laofan-dashboard-time-bar-wrap');
            const bar = barWrap.createDiv('laofan-dashboard-time-bar');
            bar.style.width = p.pct + '%';
            bar.style.background = p.label.includes('凌晨') ? '#6366f1' : p.label.includes('早上') ? '#f59e0b' : p.label.includes('下午') ? '#3b82f6' : '#8b5cf6';
            row.createSpan({ text: `${p.value}（${p.pct}%）`, cls: 'laofan-dashboard-time-pct' });
        }

        // 2. 高频标签 TOP 5（带数量，可点击筛选笔记列表）
        if (data.topTags && data.topTags.length > 0) {
            const tagCard = insightGrid.createDiv('laofan-dashboard-insight-card');
            const tagIcon = tagCard.createDiv('laofan-dashboard-insight-icon');
            tagIcon.textContent = '🏷️';
            const tagBody = tagCard.createDiv('laofan-dashboard-insight-body');
            tagBody.createDiv('laofan-dashboard-insight-label').textContent = '高频标签 TOP 5';
            const tagCloud = tagBody.createDiv('laofan-dashboard-tagcloud');
            for (const t of data.topTags) {
                const tagEl = tagCloud.createSpan('laofan-dashboard-tag');
                tagEl.innerHTML = `${t.tag} <span style="font-size:10px;opacity:0.7;font-weight:400;">${t.count}</span>`;
                tagEl.setAttribute('title', `${t.count} 篇笔记`);
                tagEl.addEventListener('click', () => {
                    this.close();
                    this.plugin.filterNotesListByTag(t.tag.replace('#', ''));
                });
            }
        }

        // 3. 待整理笔记（含最旧3篇，可点击打开）
        const inboxCard = insightGrid.createDiv('laofan-dashboard-insight-card');
        const inboxIcon = inboxCard.createDiv('laofan-dashboard-insight-icon');
        inboxIcon.textContent = '📥';
        const inboxBody = inboxCard.createDiv('laofan-dashboard-insight-body');
        inboxBody.createDiv('laofan-dashboard-insight-label').textContent = '待整理笔记';
        inboxBody.createDiv('laofan-dashboard-insight-value').textContent = `${data.inboxCount} 篇笔记`;
        if (data.topInboxStale && data.topInboxStale.length > 0) {
            const staleInboxList = inboxBody.createDiv('laofan-dashboard-recent-list');
            for (const f of data.topInboxStale) {
                const item = staleInboxList.createDiv('laofan-dashboard-recent-item laofan-dashboard-clickable');
                item.createSpan({ cls: 'laofan-dashboard-recent-name', text: f.name });
                item.createSpan({ cls: 'laofan-dashboard-recent-time', text: `已 ${f.daysAgo} 天` });
                item.addEventListener('click', () => {
                    this.close();
                    this.plugin.searchNotesList(f.name);
                });
            }
        }
        if (data.inboxOldCount > 0) {
            inboxBody.createDiv('laofan-dashboard-insight-desc').textContent = `${data.inboxOldCount} 篇超过 30 天未动`;
        }

        // 4. 最长闲置笔记 TOP 3
        const staleCard = insightGrid.createDiv('laofan-dashboard-insight-card');
        const staleIcon = staleCard.createDiv('laofan-dashboard-insight-icon');
        staleIcon.textContent = '🕰️';
        const staleBody = staleCard.createDiv('laofan-dashboard-insight-body');
        staleBody.createDiv('laofan-dashboard-insight-label').textContent = '最长闲置笔记';
        if (data.topStale && data.topStale.length > 0) {
            const staleList = staleBody.createDiv('laofan-dashboard-recent-list');
            for (const f of data.topStale) {
                const item = staleList.createDiv('laofan-dashboard-recent-item laofan-dashboard-clickable');
                item.createSpan({ cls: 'laofan-dashboard-recent-name', text: f.name });
                const daysSpan = item.createSpan({ cls: 'laofan-dashboard-recent-time' });
                daysSpan.textContent = `${f.days} 天`;
                daysSpan.style.color = f.days > 180 ? 'var(--text-error)' : 'var(--text-faint)';
                item.addEventListener('click', () => {
                    this.close();
                    this.plugin.searchNotesList(f.name);
                });
            }
        }
        staleBody.createDiv('laofan-dashboard-insight-desc').textContent = '超过 180 天用红色标记';

        // 5. 无标签笔记提醒
        const noTagCard = insightGrid.createDiv('laofan-dashboard-insight-card');
        const noTagIcon = noTagCard.createDiv('laofan-dashboard-insight-icon');
        noTagIcon.textContent = '🏷️';
        const noTagBody = noTagCard.createDiv('laofan-dashboard-insight-body');
        noTagBody.createDiv('laofan-dashboard-insight-label').textContent = '无标签笔记';
        noTagBody.createDiv('laofan-dashboard-insight-value').textContent = `${(data.noTagOldList || []).length} 篇超 30 天`;
        if (data.noTagOldList && data.noTagOldList.length > 0) {
            const noTagList = noTagBody.createDiv('laofan-dashboard-recent-list');
            for (const f of data.noTagOldList) {
                const item = noTagList.createDiv('laofan-dashboard-recent-item laofan-dashboard-clickable');
                item.createSpan({ cls: 'laofan-dashboard-recent-name', text: f.name });
                const daysSpan = item.createSpan({ cls: 'laofan-dashboard-recent-time' });
                daysSpan.textContent = `${f.days} 天`;
                item.addEventListener('click', () => {
                    this.close();
                    this.plugin.searchNotesList(f.name);
                });
            }
        }
        noTagBody.createDiv('laofan-dashboard-insight-desc').textContent = '无标签且超过 30 天未编辑';

        // 6. 孤立笔记（放在最后）
        const orphanCard = insightGrid.createDiv('laofan-dashboard-insight-card');
        const orphanIcon = orphanCard.createDiv('laofan-dashboard-insight-icon');
        orphanIcon.textContent = '📌';
        const orphanBody = orphanCard.createDiv('laofan-dashboard-insight-body');
        orphanBody.createDiv('laofan-dashboard-insight-label').textContent = '孤立笔记';
        orphanBody.createDiv('laofan-dashboard-insight-value').textContent = `${data.orphanCount} 篇`;
        if (data.orphanFiles && data.orphanFiles.length > 0) {
            const orphanList = orphanBody.createDiv('laofan-dashboard-recent-list');
            for (const f of data.orphanFiles) {
                const item = orphanList.createDiv('laofan-dashboard-recent-item laofan-dashboard-clickable');
                item.createSpan({ cls: 'laofan-dashboard-recent-name', text: f.name });
                item.addEventListener('click', () => {
                    this.close();
                    this.plugin.searchNotesList(f.name);
                });
            }
        }
        orphanBody.createDiv('laofan-dashboard-insight-desc').textContent = '没有被任何笔记引用的笔记';

        // 7. 插件列表（底部横条）
        if (data.pluginList && data.pluginList.length > 0) {
            const pluginBar = section.createDiv('laofan-dashboard-pluginbar');
            const pluginLabel = pluginBar.createSpan('laofan-dashboard-pluginbar-label');
            const disabledText = data.disabledCount > 0 ? `，未启用 ${data.disabledCount} 个` : '';
            pluginLabel.textContent = `📦 已启用 ${data.pluginList.length} 个插件${disabledText}`;
            const pluginTags = pluginBar.createSpan('laofan-dashboard-pluginbar-tags');
            for (const p of data.pluginList) {
                const tag = pluginTags.createSpan('laofan-dashboard-pluginbar-tag');
                tag.textContent = p;
                tag.setAttribute('title', `点击打开 ${p} 设置`);
                tag.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.close();
                    this.app.setting.open();
                    // 延迟一点等设置面板打开
                    setTimeout(() => {
                        try { this.app.setting.openTabById(p); } catch (ex) {
                            try { this.app.setting.openTabById(`plugin-${p}`); } catch (ex2) {}
                        }
                    }, 100);
                });
            }
        }
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}

// ============ 批量打标签弹窗 ============
class BatchTagModal extends Modal {
    constructor(app, plugin, files) {
        super(app);
        this.plugin = plugin;
        this.files = files; // TFile[]
    }

    onOpen() {
        const { contentEl, titleEl } = this;
        titleEl.setText(`🏷️ 批量打标签（${this.files.length} 篇）`);

        // 标签输入
        contentEl.createDiv({ text: '输入标签名（多个标签用逗号分隔）：', cls: 'laofan-batchtag-label' });
        this.tagInput = contentEl.createEl('input', {
            cls: 'laofan-batchtag-input',
            attr: { type: 'text', placeholder: '如: 已整理, 待归档, 工作相关' }
        });
        this.tagInput.focus();

        // 常用标签快速选择
        const quickLabel = contentEl.createDiv({ text: '快捷选择：', cls: 'laofan-batchtag-quick-label' });
        const quickTags = ['已整理', '待归档', '工作相关', '学习研究', '创作输出', '项目', '归档'];
        const quickWrap = contentEl.createDiv('laofan-batchtag-quick');
        for (const tag of quickTags) {
            const btn = quickWrap.createEl('button', { text: tag, cls: 'laofan-batchtag-quick-btn' });
            btn.addEventListener('click', () => {
                const current = this.tagInput.value.trim();
                const tags = current ? current.split(/[,，\s]+/) : [];
                if (!tags.includes(tag)) {
                    tags.push(tag);
                    this.tagInput.value = tags.join(', ');
                }
            });
        }

        // 按钮
        const btnRow = contentEl.createDiv('laofan-batchtag-btns');
        const cancelBtn = btnRow.createEl('button', { text: '取消', cls: 'mod-cta' });
        cancelBtn.addEventListener('click', () => this.close());

        this.confirmBtn = btnRow.createEl('button', { text: `为 ${this.files.length} 篇笔记添加标签`, cls: 'mod-cta laofan-batchtag-confirm' });
        this.confirmBtn.addEventListener('click', () => this.applyTags());
    }

    async applyTags() {
        const raw = this.tagInput.value.trim();
        if (!raw) { new Notice('请输入至少一个标签'); return; }
        const tags = raw.split(/[,，\s]+/).filter(t => t.trim());
        if (tags.length === 0) return;

        this.confirmBtn.disabled = true;
        this.confirmBtn.textContent = '正在添加...';

        let success = 0;
        for (const file of this.files) {
            try {
                await this.app.fileManager.processFrontMatter(file, (fm) => {
                    let existing = fm.tags;
                    if (!existing) existing = [];
                    if (!Array.isArray(existing)) existing = [existing];
                    for (const t of tags) {
                        if (!existing.includes(t)) existing.push(t);
                    }
                    fm.tags = existing;
                });
                success++;
            } catch (e) {
                console.warn('批量打标签失败:', file.path, e);
            }
        }
        new Notice(`✅ 已为 ${success} 篇笔记添加标签：${tags.join('、')}`);
        this.close();
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}

class NotesListView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.currentCategory = null; // 默认不选择任何分类，显示全部内容
        this.searchQuery = '';
        this.allFilesData = [];
        this.selectedTag = null;
        this.allTags = new Set();
        this.currentlyOpenFile = null;
        this.selectedFiles = new Set();
        this.lastClickedFile = null;
        this.filteredFiles = [];
        this.shouldAutoScroll = false;
        this.isUserScrolling = false;
        this._vaultRefreshTimer = null;
        // 从插件设置中获取配置
        this.updateSettings(plugin.settings);
    }

    getViewType() {
        return VIEW_TYPE;
    }

    getDisplayText() {
        return '笔记列表';
    }

    getIcon() {
        return 'file-text';
    }

    // 查找包含指定文件的标签页（委托给 plugin）
    findLeafWithFile(file) {
        return this.plugin.findLeafWithFile(file);
    }

    // 更新设置
    updateSettings(settings) {
        if (!settings) return;
        this.maxTagsDisplay = settings.maxTagsDisplay || 3;
        this.showThumbnails = settings.showThumbnails !== false;
        this.autoScrollToActiveNote = settings.autoScrollToActiveNote !== false;
        this.showTimeTooltip = settings.showTimeTooltip !== false;
        this.alwaysFocusCurrentTab = settings.alwaysFocusCurrentTab !== false;
    }

    async onOpen() {
        await this.buildUI();
        const loading = this.loadFilesData(true);
        
        // 获取当前活动文件
        this.currentlyOpenFile = this.app.workspace.getActiveFile()?.path || null;
        // 首次打开时，如果需要，可以自动滚动到当前笔记
        if (this.currentlyOpenFile && this.autoScrollToActiveNote) {
            this.shouldAutoScroll = true;
        }
        
        this.renderList();
        void loading;
        let viewedDay = this._getTodayStart();
        this.registerInterval(window.setInterval(() => {
            const today = this._getTodayStart();
            if (today === viewedDay) return;
            viewedDay = today;
            this.renderList();
        }, 60000));
        
        // Coalesce updates by file, so saving multiple notes never drops earlier updates.
        const pendingFiles = new Map();
        let refresh = Promise.resolve();
        const queueRefresh = (file, deleted = false) => {
            if (!(file instanceof TFile) || file.extension !== 'md') return;
            pendingFiles.set(file, deleted);
            clearTimeout(this._vaultRefreshTimer);
            this._vaultRefreshTimer = setTimeout(() => {
                const batch = [...pendingFiles];
                pendingFiles.clear();
                refresh = refresh.then(async () => {
                    if (!this.listContainer?.isConnected) return;
                    for (const [item, removed] of batch) {
                        const exists = this.app.vault.getAbstractFileByPath(item.path) === item;
                        await this.updateSingleFile(item, removed || !exists);
                    }
                    this.sortFiles();
                    if (this.listContainer?.isConnected) this.renderList();
                }).catch(error => console.error('笔记列表刷新失败:', error));
            }, 500);
        };
        const onVaultChange = file => queueRefresh(file);
        this.registerEvent(this.app.vault.on('modify', onVaultChange));
        this.registerEvent(this.app.vault.on('create', onVaultChange));
        this.registerEvent(this.app.vault.on('delete', file => queueRefresh(file, true)));
        this.registerEvent(this.app.vault.on('rename', onVaultChange));
        
        // 监听工作区文件打开事件（合并了活动文件变化和内容变化检测）
        this.registerEvent(
            this.app.workspace.on('file-open', async (file) => {
                // 更新当前打开文件的跟踪
                const previousFile = this.currentlyOpenFile;
                this.currentlyOpenFile = file?.path || null;
                const activeLeaf = this.app.workspace.getActiveViewOfType(MarkdownView)?.leaf;
                if (activeLeaf) {
                    this.currentLeaf = activeLeaf;
                }
                
                // 如果是 markdown 文件且确实切换了文件，刷新数据
                if (file instanceof TFile && file.extension === 'md' && previousFile !== this.currentlyOpenFile) {
                    this.updateActiveNoteState();
                }
                if (file instanceof TFile && file.extension === 'md') {
                    // Let the plugin record this file-open before recomputing today's list.
                    queueMicrotask(() => {
                        if (this.listContainer?.isConnected) this.renderList();
                    });
                }
            })
        );
        
        // 监听leaf切换事件
        this.registerEvent(
            this.app.workspace.on('active-leaf-change', (leaf) => {
                if (leaf) {
                    const activeFile = this.app.workspace.getActiveFile();
                    if (activeFile) {
                        const previousFile = this.currentlyOpenFile;
                        this.currentlyOpenFile = activeFile.path;
                        // 更新当前标签页引用
                        this.currentLeaf = leaf;
                        // 只有在文件真正变化时才更新
                        if (previousFile !== this.currentlyOpenFile) {
                            this.updateActiveNoteState(); // 只更新选中状态
                        }
                    }
                }
                // 视图切换回来时重新渲染挂起的列表
                this.refreshIfNeeded();
            })
        );
        
        // 监听标签页关闭事件
        this.registerEvent(
            this.app.workspace.on('layout-change', () => {
                // 检查当前标签页是否还存在
                if (this.currentLeaf) {
                    const allLeaves = this.app.workspace.getLeavesOfType('markdown');
                    const leafExists = allLeaves.some(leaf => leaf === this.currentLeaf);
                    if (!leafExists) {
                        // 标签页已被关闭，清除引用
                        this.currentLeaf = null;
                    }
                }
            })
        );
        
        // 监听滚动事件，控制置顶按钮显示
        let checkBottomTimeout;
        this.listContainer.addEventListener('scroll', () => {
            clearTimeout(checkBottomTimeout);
            checkBottomTimeout = setTimeout(() => this.checkScrollTop(), 100);
        });
    }

    async buildUI() {
        const container = this.containerEl.children[1];
        container.empty();
        container.addClass('laofan-notes-list-container');
        // 重置 Obsidian 视图容器的内边距
        container.style.padding = '0';
        container.style.margin = '0';
        // 重置父级 view-content 的 padding
        if (container.parentElement) {
            container.parentElement.style.padding = '0';
        }
        this.mainContainer = container;

        // 创建搜索框容器
        const searchContainer = container.createDiv('laofan-search-container');
        
        // 创建搜索框内部容器，用于包含标签和输入框
        const searchInner = searchContainer.createDiv('laofan-search-inner');
        
        // 创建标签容器 - 初始隐藏，在搜索框内部左侧
        this.filterTagsContainer = searchInner.createDiv('laofan-filter-tags-container');
        this.filterTagsContainer.style.display = 'none';
        
        // 创建搜索输入框 - 在内部容器中
        const searchInput = searchInner.createEl('input', {
            type: 'text',
            cls: 'laofan-search-input',
            placeholder: '搜索笔记标题、内容、标签等'
        });
        
        // 创建新建按钮，放在搜索框外部右侧
        const newNoteBtn = searchContainer.createEl('button', {
            cls: 'laofan-new-note-btn clickable-icon'
        });
        
        setIcon(newNoteBtn, 'file-plus');
        setTooltip(newNoteBtn, '新增笔记');
        
        newNoteBtn.addEventListener('click', async () => {
            await this.createNewNote();
        });

        // 排序按钮
        this.sortMethod = 'mtime'; // 默认按修改时间
        const sortBtn = searchContainer.createEl('button', {
            cls: 'laofan-sort-btn clickable-icon'
        });
        setIcon(sortBtn, 'arrow-up-down');
        setTooltip(sortBtn, '排序方式');
        sortBtn.addEventListener('click', (e) => {
            this.showSortMenu(e);
        });

        // 保存搜索输入框引用
        this.searchInput = searchInput;
        
        // 添加键盘事件处理，支持删除标签
        searchInput.addEventListener('keydown', (e) => {
            // 当输入框为空且按下退格键时，删除最后一个标签
            if (e.key === 'Backspace' && !searchInput.value && this.filterTagsContainer.children.length > 0) {
                e.preventDefault();
                // 获取最后一个标签的关闭按钮并触发点击
                const lastTag = this.filterTagsContainer.lastElementChild;
                if (lastTag) {
                    const closeBtn = lastTag.querySelector('.laofan-filter-tag-close');
                    if (closeBtn) {
                        closeBtn.click();
                    }
                }
            }
        });
        
        // 点击标签容器时聚焦搜索输入框
        this.filterTagsContainer.addEventListener('click', () => {
            searchInput.focus();
        });
        
        // 在renderFilterTags方法中添加单个标签点击聚焦逻辑
        const originalRenderFilterTags = this.renderFilterTags;
        this.renderFilterTags = () => {
            originalRenderFilterTags.call(this);
            // 为每个标签添加点击聚焦事件
            const tags = this.filterTagsContainer.querySelectorAll('.laofan-filter-tag');
            tags.forEach(tag => {
                tag.addEventListener('click', () => {
                    searchInput.focus();
                });
            });
        };

        // 监听搜索框焦点事件
        searchInput.addEventListener('focus', () => {
            searchInput.placeholder = '搜索笔记标题、内容、标签等';
        });
        
        searchInput.addEventListener('blur', () => {
            if (!searchInput.value) {
                searchInput.placeholder = '🔍搜索';
            }
        });

        // 监听搜索输入
        searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.resetPagination();
            this.renderList();
        });

        // 创建分类标签
        const categoryContainer = container.createDiv('laofan-category-container');
        const categories = ['笔记', '链接', '图片和视频', '文件'];
        
        categories.forEach((category) => {
            const categoryBtn = categoryContainer.createEl('button', {
                cls: 'laofan-category-btn',
            });
            // 使用图标+文字
            const icons = {'笔记':'📝','链接':'🔗','图片和视频':'🖼️','文件':'📁'};
            categoryBtn.createSpan({text: icons[category] || ''});
            categoryBtn.createSpan({text: category});
            
            if (category === this.currentCategory) {
                categoryBtn.addClass('active');
            }
            
            categoryBtn.addEventListener('click', () => {
                this.currentCategory = category;
                this.selectedTag = null; // 清除标签筛选
                // 移除所有按钮的active状态
                categoryContainer.querySelectorAll('.laofan-category-btn').forEach(btn => {
                    btn.removeClass('active');
                });
                this.hideTagDropdown();
                this.resetPagination();
                this.renderList();
                // 聚焦搜索输入框
                this.searchInput.focus();
            });
        });
        
        // 添加下拉按钮
        const dropdownBtn = categoryContainer.createEl('button', {
            cls: 'laofan-dropdown-btn',
            text: '▼'
        });
        
        // 创建标签下拉菜单（相对于分类容器）
        this.tagDropdown = container.createDiv('laofan-tag-dropdown');
        this.tagDropdown.style.display = 'none';
        
        dropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleTagDropdown();
        });
        
        // 点击外部关闭下拉菜单
        this.closeDropdownHandler = (e) => {
            if (this.tagDropdown && !this.tagDropdown.contains(e.target) && !dropdownBtn.contains(e.target)) {
                this.hideTagDropdown();
            }
        };
        document.addEventListener('click', this.closeDropdownHandler);

        this.todayViewedButton = categoryContainer.createEl('button', {
            cls: 'laofan-today-viewed-button',
            text: '今日已看 · 0',
            attr: { type: 'button', 'aria-pressed': 'false' }
        });
        this.todayViewedButton.addEventListener('click', () => {
            this.showTodayViewed = !this.showTodayViewed;
            this.resetPagination();
            this.listContainer.scrollTop = 0;
            this.renderList();
        });

        // 创建列表容器
        this.listContainer = container.createDiv('laofan-notes-list');
        
        // 创建底部笔记数量显示元素
        this.notesCountEl = container.createDiv('laofan-notes-count');
        this.notesCountEl.style.cursor = 'pointer';
        
        // 点击底部状态栏显示详细信息
        this.notesCountEl.addEventListener('click', () => {
            this.plugin.showStorageDetail(this.notesCountEl);
        });
        
        // 创建快速置顶按钮
        this.scrollToTopBtn = container.createDiv('laofan-scroll-to-top-btn');
        this.scrollToTopBtn.style.display = 'none'; // 默认隐藏
        setIcon(this.scrollToTopBtn, 'arrow-up');
        setTooltip(this.scrollToTopBtn, '回到顶部');
        
        // 点击按钮滚动到顶部
        this.scrollToTopBtn.addEventListener('click', () => {
            if (this.listContainer) {
                this.listContainer.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }
        });
    }

    async loadFilesData(progressive = false) {
        const allFiles = this.app.vault.getMarkdownFiles();
        const { notesSize, attachSize, attachmentCount } = this.plugin.getVaultStorageStats();
        this.notesSize = notesSize;
        this.attachmentSize = attachSize;
        this.attachmentCount = attachmentCount;
        this.allTags.clear();

        const entries = allFiles.map(file => {
            const tags = this.getTagsFromCache(file);
            tags.forEach(tag => this.allTags.add(tag));
            return {
                file,
                mtime: file.stat?.mtime ?? 0,
                ctime: file.stat?.ctime ?? 0,
                basename: file.basename,
                tags,
                content: ''
            };
        });
        this._fileLoad = entries;
        this.allFilesData = entries;
        this.sortFiles();
        if (progressive) await new Promise(resolve => setTimeout(resolve, 0));

        const ordered = [...this.allFilesData];
        const batchSize = 16;
        for (let offset = 0; offset < ordered.length && this._fileLoad === entries; offset += batchSize) {
            await Promise.all(ordered.slice(offset, offset + batchSize).map(async item => {
                const mtime = item.mtime;
                try {
                    const content = await this.app.vault.cachedRead(item.file);
                    if (this._fileLoad === entries && item.mtime === mtime) item.content = content;
                } catch (error) {
                    // A file can be removed while indexing the list.
                }
            }));
            if (progressive && this._fileLoad === entries && offset === 0) this.renderList();
        }
        if (this._fileLoad !== entries) return;
        this._fileLoad = null;
        if (progressive) this.renderList();
    }

    /** 用 metadataCache 提取标签（零 IO） */
    getTagsFromCache(file) {
        const tags = [];
        const cache = this.app.metadataCache.getFileCache(file);
        if (cache?.frontmatter?.tags) {
            const fmTags = cache.frontmatter.tags;
            if (Array.isArray(fmTags)) {
                fmTags.forEach(t => { if (t) tags.push(String(t)); });
            }
        }
        if (cache?.tags) {
            cache.tags.forEach(t => {
                const tag = t.tag.replace(/^#/, '');
                if (!tags.includes(tag)) tags.push(tag);
            });
        }
        return tags;
    }

    /** 增量更新单个文件（文件变化时调用，避免全量 reload） */
    async updateSingleFile(file, isDelete = false) {
        if (!(file instanceof TFile) || file.extension !== 'md') return;

        // 删除：从 allFilesData 移除
        if (isDelete) {
            this.allFilesData = this.allFilesData?.filter(d => d.file.path !== file.path) || [];
            return;
        }

        const stat = file.stat;
        const existing = this.allFilesData?.find(d => d.file.path === file.path);

        const tags = this.getTagsFromCache(file);
        tags.forEach(tag => this.allTags.add(tag));

        // 读内容
        let content = '';
        try { content = await this.app.vault.read(file); } catch (e) {}

        if (existing) {
            existing.mtime = stat ? stat.mtime : 0;
            existing.ctime = stat ? stat.ctime : 0;
            existing.basename = file.basename;
            existing.tags = tags;
            existing.content = content;
        } else {
            this.allFilesData.push({
                file,
                mtime: stat ? stat.mtime : 0,
                ctime: stat ? stat.ctime : 0,
                content,
                basename: file.basename,
                tags
            });
        }
    }

    extractTags(content, file) {
        const tags = [];
        
        // 从 frontmatter 提取标签
        const frontmatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
        if (frontmatterMatch) {
            const frontmatter = frontmatterMatch[1];
            // 匹配 tags: [tag1, tag2] 或 tags: ["tag1", "tag2"]
            const tagsArrayMatch = frontmatter.match(/tags:\s*\[(.*?)\]/s);
            if (tagsArrayMatch) {
                tagsArrayMatch[1].split(',').forEach(tag => {
                    const cleanTag = tag.trim().replace(/['"]/g, '');
                    if (cleanTag) tags.push(cleanTag);
                });
            } else {
                // 匹配 tags: tag1 或 tags: "tag1" 或 tags: - tag1
                const tagsLines = frontmatter.split('\n').filter(line => line.trim().startsWith('tags:'));
                tagsLines.forEach(line => {
                    // 处理 tags: - tag1 格式
                    const dashMatch = line.match(/tags:\s*-\s*(.+)/);
                    if (dashMatch) {
                        const tag = dashMatch[1].trim().replace(/['"]/g, '');
                        if (tag) tags.push(tag);
                    } else {
                        // 处理 tags: tag1 格式
                        const simpleMatch = line.match(/tags:\s*(.+)/);
                        if (simpleMatch) {
                            const tag = simpleMatch[1].trim().replace(/['"]/g, '');
                            if (tag && !tag.startsWith('[')) {
                                tags.push(tag);
                            }
                        }
                    }
                });
            }
        }
        
        // 从内容中提取 #标签（排除代码块中的）
        const codeBlockRegex = /```[\s\S]*?```/g;
        const contentWithoutCode = content.replace(codeBlockRegex, '');
        const hashTags = contentWithoutCode.match(/#[\w\u4e00-\u9fa5]+/g);
        if (hashTags) {
            hashTags.forEach(tag => {
                const cleanTag = tag.substring(1); // 移除 #
                if (cleanTag && !tags.includes(cleanTag)) {
                    tags.push(cleanTag);
                }
            });
        }
        
        return tags;
    }

    toggleTagDropdown() {
        if (this.tagDropdown.style.display === 'none') {
            this.showTagDropdown();
        } else {
            this.hideTagDropdown();
        }
    }

    // 计算指定分类的笔记数量
    getCategoryCount(category) {
        let count = 0;
        this.allFilesData.forEach(item => {
            if (category === '笔记') {
                if (item.file.extension === 'md') count++;
            } else if (category === '链接') {
                if (item.content.includes('http://') || 
                    item.content.includes('https://') || 
                    item.content.includes('ftp://') ||
                    item.content.includes('sftp://') ||
                    item.content.includes('mailto:') ||
                    item.content.includes('tel:') ||
                    item.content.includes('magnet:')) count++;
            } else if (category === '图片') {
                const imageExts = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.svg'];
                if (item.content.includes('![') || item.content.toLowerCase().includes('<img') || imageExts.some(ext => item.content.toLowerCase().includes(ext))) count++;
            } else if (category === '视频') {
                const videoExts = ['.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'];
                if (videoExts.some(ext => item.content.toLowerCase().includes(ext))) count++;
            } else if (category === '图片和视频') {
                const mediaExts = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.svg', '.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'];
                if (item.content.includes('![') || item.content.toLowerCase().includes('<img') || mediaExts.some(ext => item.content.toLowerCase().includes(ext))) count++;
            } else if (category === '文件') {
                // 文件：包含文件链接但排除图片
                const hasFileLink = this.hasFile(item.content);
                const hasImage = this.getFirstImageUrl(item.content) !== null;
                if (hasFileLink && !hasImage) count++;
            }
        });
        return count;
    }
    
    // 计算指定标签的笔记数量
    getTagCount(tag) {
        return this.allFilesData.filter(item => item.tags && item.tags.includes(tag)).length;
    }
    
    showSortMenu(e) {
        const { Menu } = require('obsidian');
        const menu = new Menu();
        const options = [
            { key: 'mtime', label: '最近修改' },
            { key: 'ctime', label: '最近创建' },
            { key: 'views', label: '最常查看' },
            { key: 'name', label: '按名称' }
        ];
        for (const opt of options) {
            menu.addItem(item => item
                .setTitle(opt.label)
                .setChecked(this.sortMethod === opt.key)
                .onClick(() => {
                    this.sortMethod = opt.key;
                    this.sortFiles();
                    this.renderList();
                })
            );
        }
        menu.showAtMouseEvent(e);
    }

    sortFiles() {
        if (!this.allFilesData) return;
        const vc = this.plugin.viewCounts || {};
        this.allFilesData.sort((a, b) => {
            switch (this.sortMethod) {
                case 'views':
                    return (vc[b.file.path] || 0) - (vc[a.file.path] || 0);
                case 'ctime':
                    return b.ctime - a.ctime;
                case 'name':
                    return a.basename.localeCompare(b.basename, 'zh-CN');
                case 'mtime':
                default:
                    return b.mtime - a.mtime;
            }
        });
    }

    showTagDropdown() {
        this.tagDropdown.empty();
        this.tagDropdown.style.display = 'block';
        
        // 获取搜索框位置，将下拉框定位在搜索框正下方并向上移动2px
        const searchContainer = this.containerEl.querySelector('.laofan-search-container');
        if (searchContainer) {
            const rect = searchContainer.getBoundingClientRect();
            const containerRect = this.containerEl.getBoundingClientRect();
            this.tagDropdown.style.left = `${rect.left - containerRect.left}px`;
            this.tagDropdown.style.top = `${rect.bottom - containerRect.top + 2}px`;
            this.tagDropdown.style.width = `${rect.width}px`;
        }
        
        // 创建类型标题和折叠按钮的容器
        const typeHeaderContainer = this.tagDropdown.createDiv('laofan-type-header');
        
        // 添加"类型"标题
        const typeTitle = typeHeaderContainer.createDiv('laofan-modal-section-title');
        typeTitle.setText('类型');
        
        // 添加折叠按钮，与类型标题同一行
        const collapseBtn = typeHeaderContainer.createEl('button', {
            cls: 'laofan-modal-collapse-btn',
            text: '▲'
        });
        
        // 折叠按钮点击事件
        collapseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.hideTagDropdown();
        });
        
        // 创建类型网格容器
        const typeGrid = this.tagDropdown.createDiv('laofan-modal-grid');
        
        // 添加分类选项，确保默认显示所有内容，新增图片和视频选项
        const categories = ['最近使用', '笔记', '链接', '图片', '视频', '图片和视频', '文件'];
        categories.forEach(category => {
            const count = this.getCategoryCount(category);
            const categoryBtn = typeGrid.createEl('button', {
                cls: 'laofan-modal-grid-item'
            });
            
            // 创建文本部分
            const textSpan = categoryBtn.createSpan('laofan-modal-grid-text');
            textSpan.setText(category);
            
            // 创建数字部分，用括号包裹，添加特殊样式
            const countSpan = categoryBtn.createSpan('laofan-modal-grid-count');
            countSpan.setText(` (${count})`);
            
            if (this.currentCategory === category) {
                categoryBtn.addClass('active');
            }
            categoryBtn.addEventListener('click', () => {
                this.currentCategory = category;
                this.selectedTag = null; // 清除标签筛选
                this.renderTagDropdown();
                this.resetPagination();
                this.renderList();
            });
        });
        
        // 添加"标签"标题
        const tagTitle = this.tagDropdown.createDiv('laofan-modal-section-title');
        tagTitle.setText('标签');
        
        // 创建标签网格容器
        const tagGrid = this.tagDropdown.createDiv('laofan-modal-grid');
        
        // 添加"全部"标签选项
        const allTagBtn = tagGrid.createEl('button', {
            cls: 'laofan-modal-grid-item'
        });
        
        // 创建文本部分
        const allTextSpan = allTagBtn.createSpan('laofan-modal-grid-text');
        allTextSpan.setText('全部');
        
        // 创建数字部分
        const allCountSpan = allTagBtn.createSpan('laofan-modal-grid-count');
        allCountSpan.setText(` (${this.allFilesData.length})`);
        
        if (!this.selectedTag) {
            allTagBtn.addClass('active');
        }
        allTagBtn.addEventListener('click', () => {
            this.selectedTag = null;
            this.renderTagDropdown();
            this.resetPagination();
            this.renderList();
        });
        
        // 添加所有标签，网格布局展示，显示数量
        const sortedTags = Array.from(this.allTags).sort();
        sortedTags.forEach(tag => {
            const count = this.getTagCount(tag);
            const tagBtn = tagGrid.createEl('button', {
                cls: 'laofan-modal-grid-item'
            });
            
            // 创建文本部分
            const textSpan = tagBtn.createSpan('laofan-modal-grid-text');
            textSpan.setText(tag);
            
            // 创建数字部分
            const countSpan = tagBtn.createSpan('laofan-modal-grid-count');
            countSpan.setText(` (${count})`);
            
            if (this.selectedTag === tag) {
                tagBtn.addClass('active');
            }
            tagBtn.addEventListener('click', () => {
                this.selectedTag = tag;
                this.renderTagDropdown();
                this.resetPagination();
                this.renderList();
            });
        });
        
        // 添加总数量显示在右下角
        const totalCountContainer = this.tagDropdown.createDiv('laofan-modal-total-count');
        totalCountContainer.setText(`共 ${this.allFilesData.length} 篇笔记`);
    }

    renderTagDropdown() {
        if (this.tagDropdown.style.display === 'block') {
            this.showTagDropdown();
        }
    }

    hideTagDropdown() {
        this.tagDropdown.style.display = 'none';
    }

    filterFiles() {
        let filtered = [...this.allFilesData];
        
        // 排除指定目录下的笔记
        const excludeFolders = this.plugin?.settings?.excludeFolders || [];
        if (excludeFolders.length > 0) {
            filtered = filtered.filter(item => {
                const filePath = item.file.path;
                return !excludeFolders.some(folder => filePath.startsWith(folder + '/') || filePath.startsWith(folder + '\\'));
            });
        }
        
        const today = this._getTodayStart();
        const now = Date.now();
        this.todayViews = new Map();
        for (const { file } of filtered) {
            let latest = 0;
            for (const time of this.plugin.viewTimestamps?.[file.path] || []) {
                if (time >= today && time <= now && time > latest) latest = time;
            }
            if (latest) this.todayViews.set(file.path, latest);
        }
        this.todayViewedButton?.setText(`今日已看 · ${this.todayViews.size}`);
        this.todayViewedButton?.setAttribute('aria-pressed', String(Boolean(this.showTodayViewed)));
        if (this.showTodayViewed) {
            filtered = filtered.filter(item => this.todayViews.has(item.file.path));
            filtered.sort((a, b) => this.todayViews.get(b.file.path) - this.todayViews.get(a.file.path));
        }

        // 当有搜索关键词时，直接搜索所有文件，忽略分类限制
        if (this.searchQuery) {
            filtered = filtered.filter(item => {
                const searchLower = this.searchQuery.toLowerCase();
                const hasTagMatch = item.tags && item.tags.some(tag => 
                    tag.toLowerCase().includes(searchLower)
                );
                return item.basename.toLowerCase().includes(searchLower) ||
                       item.content.toLowerCase().includes(searchLower) ||
                       hasTagMatch;
            });
        } else {
            // 没有搜索关键词时，才进行分类筛选
            if (!this.showTodayViewed && this.currentCategory !== null) {
                if (this.currentCategory === '笔记') {
                    // 笔记：所有 markdown 文件
                    filtered = filtered.filter(item => item.file.extension === 'md');
                } else if (this.currentCategory === '链接') {
                    // 链接：包含各种协议的链接的笔记（用 includes 避免正则 g 标志的 lastIndex bug）
                    filtered = filtered.filter(item => 
                        item.content.includes('http://') || 
                        item.content.includes('https://') || 
                        item.content.includes('ftp://') ||
                        item.content.includes('sftp://') ||
                        item.content.includes('mailto:') ||
                        item.content.includes('tel:') ||
                        item.content.includes('magnet:')
                    );
                } else if (this.currentCategory === '图片') {
                    // 图片：包含图片链接的笔记
                    const imageExts = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.svg'];
                    filtered = filtered.filter(item => 
                        item.content.includes('![') ||
                        item.content.toLowerCase().includes('<img') ||
                        imageExts.some(ext => item.content.toLowerCase().includes(ext))
                    );
                } else if (this.currentCategory === '视频') {
                    // 视频：包含视频链接的笔记
                    const videoExts = ['.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'];
                    filtered = filtered.filter(item => 
                        videoExts.some(ext => item.content.toLowerCase().includes(ext))
                    );
                } else if (this.currentCategory === '图片和视频') {
                    // 图片和视频：包含图片或视频链接的笔记
                    const mediaExts = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.svg', '.mp4', '.avi', '.mov', '.mkv', '.wmv', '.flv', '.webm'];
                    filtered = filtered.filter(item => 
                        item.content.includes('![') ||
                        item.content.toLowerCase().includes('<img') ||
                        mediaExts.some(ext => item.content.toLowerCase().includes(ext))
                    );
                } else if (this.currentCategory === '文件') {
                    // 文件：包含附件引用或文件链接的笔记，但排除图片
                    filtered = filtered.filter(item => {
                        // 检查是否有文件链接（非图片）
                        const hasFileLink = this.hasFile(item.content);
                        // 检查是否有图片（如果有图片，则排除）
                        const hasImage = this.getFirstImageUrl(item.content) !== null;
                        // 只返回有文件但没有图片的笔记
                        return hasFileLink && !hasImage;
                    });
                }
            }
        }
        
        // 根据标签筛选（无论是否有搜索关键词）
        if (this.selectedTag) {
            filtered = filtered.filter(item => 
                item.tags && item.tags.includes(this.selectedTag)
            );
        }
        
        return filtered;
    }

    // 清除多选状态并刷新筛选标签
    resetPagination() {
        this.visibleNoteCount = 80;
        this.selectedFiles.clear();
        this.lastClickedFile = null;
        this.renderFilterTags();
    }
    
    // 渲染筛选标签
    renderFilterTags() {
        // 清空现有标签
        this.filterTagsContainer.empty();
        
        let hasFilters = false;
        
        // 如果有选择的分类，添加分类标签
        if (this.currentCategory) {
            const categoryTag = this.filterTagsContainer.createDiv('laofan-filter-tag');
            categoryTag.setText(this.currentCategory);
            
            // 添加关闭按钮
            const closeBtn = categoryTag.createSpan('laofan-filter-tag-close');
            closeBtn.setText('×');
            closeBtn.addEventListener('click', () => {
                this.currentCategory = null;
                this.resetPagination();
                this.renderList();
                // 移除按钮的active状态
                const categoryBtns = this.containerEl.querySelectorAll('.laofan-category-btn');
                categoryBtns.forEach(btn => btn.removeClass('active'));
            });
            hasFilters = true;
        }
        
        // 如果有选择的标签，添加标签筛选
        if (this.selectedTag) {
            const tagTag = this.filterTagsContainer.createDiv('laofan-filter-tag');
            tagTag.setText(this.selectedTag);
            
            // 添加关闭按钮
            const closeBtn = tagTag.createSpan('laofan-filter-tag-close');
            closeBtn.setText('×');
            closeBtn.addEventListener('click', () => {
                this.selectedTag = null;
                this.resetPagination();
                this.renderList();
                // 更新标签下拉菜单的active状态
                this.renderTagDropdown();
            });
            hasFilters = true;
        }
        
        // 显示或隐藏筛选标签容器
        this.filterTagsContainer.style.display = hasFilters ? 'flex' : 'none';
    }
    
    // 外部调用：设置标签筛选
    setFilterTag(tag) {
        this.selectedTag = tag.startsWith('#') ? tag.substring(1) : tag;
        this.resetPagination();
        this.renderList();
        this.renderFilterTags();
    }

    // 检查是否在顶部，显示/隐藏快速置顶按钮
    checkScrollTop() {
        if (!this.listContainer || !this.scrollToTopBtn) return;
        
        const { scrollTop } = this.listContainer;
        const isAtTop = scrollTop <= 20; // 允许20px的误差
        
        if (isAtTop) {
            this.scrollToTopBtn.style.display = 'none';
        } else {
            this.scrollToTopBtn.style.display = 'flex';
        }
    }
    
    // 只更新当前活动笔记的选中状态，不重新渲染整个列表
    updateActiveNoteState() {
        if (!this.listContainer) return;
        
        const allNoteItems = this.listContainer.querySelectorAll('.laofan-note-item');
        allNoteItems.forEach(item => {
            item.classList.remove('laofan-note-item-active');
        });
        
        if (this.currentlyOpenFile) {
            allNoteItems.forEach(item => {
                const filePath = item.getAttribute('data-file-path');
                if (filePath === this.currentlyOpenFile) {
                    item.classList.add('laofan-note-item-active');
                }
            });
        }
    }
    
    // 检查文件扩展名是否为图片格式
    isImageExtension(filePath) {
        if (!filePath) return false;
        const ext = filePath.toLowerCase().split('.').pop().split('|')[0].trim(); // 处理可能的尺寸参数
        const imageExtensions = [
            'jpg', 'jpeg', 'jpe', 'jfif', // JPEG
            'png', // PNG
            'gif', // GIF
            'webp', // WebP
            'heic', 'heif', // HEIC/HEIF
            'svg', // SVG
            'bmp', // BMP
            'wbmp', // WBMP
            'avif', // AVIF
            'ico' // ICO
        ];
        return imageExtensions.includes(ext);
    }
    
    // 提取笔记内容中的第一张图片URL（只识别真正的图片格式）
    getFirstImageUrl(content) {
        // 匹配Obsidian内部图片链接：![[image.jpg]] 或 ![[path/image.jpg]]
        const wikiImageMatch = content.match(/!\[\[([^\]]+)\]\]/);
        if (wikiImageMatch && wikiImageMatch[1]) {
            const imagePath = wikiImageMatch[1].split('|')[0].trim(); // 处理可能的尺寸参数
            // 只有图片格式才返回，否则返回null
            if (this.isImageExtension(imagePath)) {
                return 'internal:' + imagePath;
            }
            // 如果不是图片格式，返回null（让hasFile处理）
            return null;
        }
        
        // 匹配Markdown图片链接：![alt](url)
        const markdownImageMatch = content.match(/!\[(.*?)\]\((.*?)\)/);
        if (markdownImageMatch && markdownImageMatch[2]) {
            const url = markdownImageMatch[2].trim();
            // 检查URL是否为图片格式
            if (this.isImageExtension(url)) {
                return url;
            }
            return null;
        }
        
        // 匹配HTML图片标签：<img src="url">
        const htmlImageMatch = content.match(/<img.*?src=["'](.*?)["'].*?>/);
        if (htmlImageMatch && htmlImageMatch[1]) {
            const url = htmlImageMatch[1].trim();
            // 检查URL是否为图片格式
            if (this.isImageExtension(url)) {
                return url;
            }
            return null;
        }
        
        return null;
    }
    
    // 检查笔记内容是否包含图片
    hasImage(content) {
        return this.getFirstImageUrl(content) !== null;
    }
    
    // 获取第一个文件链接（用于显示文件图标）
    getFirstFileLink(content) {
        // 匹配所有内部链接（包括 ![[file]] 和 [[file]]）
        const wikiLinkMatches = content.matchAll(/!?\[\[([^\]]+)\]\]/g);
        for (const match of wikiLinkMatches) {
            const linkPath = match[1].split('|')[0].trim();
            // 如果不是图片格式，则视为文件
            if (!this.isImageExtension(linkPath)) {
                return 'internal:' + linkPath;
            }
        }
        
        // 匹配Markdown链接中的文件（非图片链接，排除以!开头的图片链接）
        const markdownLinkMatches = content.matchAll(/\[(.*?)\]\((.*?)\)/g);
        for (const match of markdownLinkMatches) {
            // 检查是否是以!开头的图片链接
            const fullMatch = match[0];
            if (fullMatch.startsWith('!')) {
                continue; // 跳过图片链接
            }
            const url = match[2].trim();
            // 如果不是图片格式，则视为文件
            if (!this.isImageExtension(url)) {
                return url;
            }
        }
        
        // 匹配 [文件] 标记
        const filePattern = /\[文件\].*?\.([^\s\]\)]+)/g;
        const fileMatch = filePattern.exec(content);
        if (fileMatch && fileMatch[0]) {
            return fileMatch[0]; // 返回完整的匹配内容
        }
        
        return null;
    }
    
    // 检查笔记内容是否包含文件
    hasFile(content) {
        return this.getFirstFileLink(content) !== null;
    }
    
    
    // 根据文件扩展名获取文件图标
    getFileIcon(filePath) {
        if (!filePath) return { icon: '📄', type: 'default' };
        
        const ext = filePath.toLowerCase().split('.').pop().split('|')[0].trim();
        
        // JavaScript 文件
        if (['js', 'jsx'].includes(ext)) return { icon: 'JS', type: 'js' };
        
        // TypeScript 文件
        if (['ts', 'tsx'].includes(ext)) return { icon: 'TS', type: 'code' };
        
        // CSS 文件
        if (['css', 'scss', 'sass', 'less'].includes(ext)) return { icon: '#', type: 'css' };
        
        // JSON 文件
        if (['json'].includes(ext)) return { icon: '{}', type: 'json' };
        
        // YAML 文件
        if (['yaml', 'yml'].includes(ext)) return { icon: 'YAML', type: 'code' };
        
        // 表格文件
        if (['xls', 'xlsx', 'csv'].includes(ext)) return { icon: '⊞', type: 'table' };
        
        // 压缩文件
        if (['zip', 'rar', '7z', 'gzip', 'gz', 'tar'].includes(ext)) return { icon: '📦', type: 'archive' };
        if (['cbr', 'cbz', 'cb7'].includes(ext)) return { icon: '📚', type: 'archive' };
        
        // 文档文件
        if (['pdf'].includes(ext)) return { icon: '📕', type: 'document' };
        if (['doc', 'docx'].includes(ext)) return { icon: '📘', type: 'document' };
        if (['ppt', 'pptx'].includes(ext)) return { icon: '📽️', type: 'document' };
        
        // 代码文件（通用代码图标）
        if (['html', 'htm', 'xml'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['py'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['java'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['cpp', 'c', 'h', 'hpp'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['go'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['rs'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['php'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['rb'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['swift'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['kt'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['vue'].includes(ext)) return { icon: '</>', type: 'code' };
        if (['sh', 'bash', 'zsh', 'fish'].includes(ext)) return { icon: '</>', type: 'code' };
        
        // 文本文件
        if (['txt', 'md', 'markdown'].includes(ext)) return { icon: '📄', type: 'text' };
        
        // 默认文件图标
        return { icon: '📄', type: 'default' };
    }
    
    /** 检查当前视图是否显示在屏幕上 */
    _isViewActive() {
        return this.leaf && this.containerEl && this.containerEl.isConnected;
    }

    /** 重新渲染（外部触发，如活跃 leaf 切换回来时） */
    refreshIfNeeded() {
        if (this._pendingRender && this._isViewActive()) {
            this.renderList();
        }
    }

    renderList() {
        // 视图不可见时跳过渲染
        if (!this._isViewActive()) {
            this._pendingRender = true;
            return;
        }
        this._pendingRender = false;

        // 重新获取筛选后的所有笔记
        const allFilteredFiles = this.filterFiles();
        this.filteredFiles = allFilteredFiles;
        
        // Preserve the scroll position when background indexing refreshes the cards.
        const scrollTop = this.listContainer.scrollTop;
        this.listContainer.empty();
        
        if (this.filteredFiles.length === 0) {
            const emptyEl = this.listContainer.createDiv('laofan-empty-state');
            emptyEl.innerHTML = SVG_EMPTY_STATE;
            const textEl = emptyEl.createDiv('laofan-empty-text');
            textEl.setText(this._fileLoad ? '正在读取笔记…' : this.showTodayViewed ? '没有匹配的今日已看笔记' : '暂无笔记');
            this.updateNotesCount();
            return;
        }

        let activeNoteElement = null;
        
        const activeIndex = this.shouldAutoScroll
            ? this.filteredFiles.findIndex(item => item.file.path === this.currentlyOpenFile)
            : -1;
        const visibleCount = Math.max(this.visibleNoteCount ?? 80, activeIndex + 1);
        this.visibleNoteCount = visibleCount;
        const visibleFiles = this.filteredFiles.slice(0, visibleCount);
        const allGroups = this.showTodayViewed
            ? [{ key: 'viewed-today', items: visibleFiles }]
            : this.groupByTime(visibleFiles);
        let globalIndex = 0;
        
        for (const group of allGroups) {
            const groupKey = group.key;
            
            // 时间分组标题
            const groupHeader = this.listContainer.createDiv('laofan-group-header');
            const label = this._getGroupLabelText(groupKey, group.items.length);
            const arrow = groupHeader.createSpan('laofan-group-arrow');
            arrow.setText('▼');
            const labelSpan = groupHeader.createSpan();
            labelSpan.setText(label);
            const countBadge = groupHeader.createSpan('laofan-group-count');
            countBadge.setText(String(group.items.length));
            
            const groupBody = this.listContainer.createDiv('laofan-group-body');
            
            for (const item of group.items) {
                const noteItem = this.createNoteItemDOM(item, globalIndex);
                groupBody.appendChild(noteItem);
                globalIndex++;
                if (this.currentlyOpenFile === item.file.path) {
                    noteItem.classList.add('laofan-note-item-active');
                    activeNoteElement = noteItem;
                }
                if (this.selectedFiles.has(item.file.path)) {
                    noteItem.classList.add('laofan-note-item-selected');
                }
            }
            
            groupHeader.addEventListener('click', () => {
                const collapsed = groupHeader.hasClass('laofan-group-collapsed');
                if (collapsed) {
                    groupHeader.removeClass('laofan-group-collapsed');
                    groupBody.style.display = '';
                } else {
                    groupHeader.addClass('laofan-group-collapsed');
                    groupBody.style.display = 'none';
                }
            });
        }
        
        if (this.filteredFiles.length > visibleCount) {
            const more = this.listContainer.createEl('button', {
                cls: 'laofan-notes-load-more',
                text: `显示更多（还有 ${this.filteredFiles.length - visibleCount} 篇）`
            });
            more.addEventListener('click', () => {
                const previousScroll = this.listContainer.scrollTop;
                this.visibleNoteCount = visibleCount + 80;
                this.renderList();
                this.listContainer.scrollTop = previousScroll;
            });
        }

        // 自动滚动到活动笔记
        requestAnimationFrame(() => {
            if (this.shouldAutoScroll && activeNoteElement && !this.isUserScrolling) {
                activeNoteElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest'
                });
                this.shouldAutoScroll = false;
            }
        });
        
        this.listContainer.scrollTop = scrollTop;
        // 更新笔记数量显示
        this.updateNotesCount();
    }
    
    // 更新笔记数量显示
    updateNotesCount() {
        if (!this.notesCountEl) return;
        
        const totalCount = this.filteredFiles ? this.filteredFiles.length : 0;
        const totalSize = (this.notesSize || 0) + (this.attachmentSize || 0);
        
        // 统计文件夹数量
        let folderCount = 0;
        try {
            const countFolders = (folder) => {
                folderCount++;
                if (folder.children) {
                    for (const child of folder.children) {
                        if (child instanceof TFolder) countFolders(child);
                    }
                }
            };
            const root = this.app.vault.getRoot();
            if (root && root.children) {
                for (const child of root.children) {
                    if (child instanceof TFolder) countFolders(child);
                }
            }
        } catch (e) {}
        
        const parts = [`共 ${totalCount} 篇笔记`];
        parts.push(`${folderCount} 个目录`);
        
        if (this.attachmentCount > 0) {
            parts.push(`附件 ${this.attachmentCount} 个`);
        }
        
        parts.push(`总容量: ${this._formatFileSize(totalSize)}`);
        
        this.notesCountEl.setText(parts.join('  ·  '));
        this.notesCountEl.title = this._getCountTooltip(folderCount);
        this.notesCountEl.style.display = 'block';
    }

    _getCountTooltip(folderCount) {
        const lines = ['📊 Obsidian存储详情', ''];
        lines.push(`笔记: ${this.allFilesData.length} 篇  ${this._formatFileSize(this.notesSize || 0)}`);
        if (folderCount !== undefined) lines.push(`文件夹: ${folderCount} 个`);
        lines.push(`附件: ${this.attachmentCount || 0} 个  ${this._formatFileSize(this.attachmentSize || 0)}`);
        lines.push(`合计: ${this._formatFileSize((this.notesSize || 0) + (this.attachmentSize || 0))}`);
        return lines.join('\n');
    }

    _formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
        return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    }

    getContentPreview(content) {
        // 移除 frontmatter
        const frontmatterRegex = /^---\s*\n[\s\S]*?\n---\s*\n/;
        let text = content.replace(frontmatterRegex, '');
        
        // 移除 markdown 语法
        text = text
            .replace(/^#+\s+/gm, '') // 标题
            .replace(/\*\*(.*?)\*\*/g, '$1') // 粗体
            .replace(/\*(.*?)\*/g, '$1') // 斜体
            .replace(/\[(.*?)\]\(.*?\)/g, '$1') // 链接
            .replace(/!\[(.*?)\]\(.*?\)/g, '$1') // 图片
            .replace(/`(.*?)`/g, '$1') // 行内代码
            .replace(/```[\s\S]*?```/g, '') // 代码块
            .trim();
        
        // 取前两行内容
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length > 0) {
            // 取前两行，合并成一个预览
            const previewLines = lines.slice(0, 2).join('\n').trim();
            return previewLines.length > 100 ? previewLines.substring(0, 100) + '...' : previewLines;
        }
        
        return '';
    }

    highlightText(element, text, query) {
        if (!query || !text) {
            element.textContent = text;
            return;
        }
        const regex = new RegExp(`(${this.escapeRegex(query)})`, 'gi');
        for (const [index, part] of text.split(regex).entries()) {
            if (index % 2) element.createEl('mark', { cls: 'laofan-search-highlight', text: part });
            else if (part) element.appendChild(element.ownerDocument.createTextNode(part));
        }
    }

    escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    toggleDebugPanel() {
        const existing = document.querySelector('.laofan-debug-panel');
        if (existing) { existing.remove(); return; }

        // 定义可调试的 CSS 属性
        const items = [
            { section: '搜索框' },
            { label: '搜索框内边距', css: '.laofan-search-container', prop: 'padding', min: 0, max: 24, default: 6 },
            { label: '搜索框底边框', css: '.laofan-search-container', prop: 'borderBottomWidth', min: 0, max: 4, default: 1 },
            { section: '分类栏' },
            { label: '分类栏内边距', css: '.laofan-category-container', prop: 'paddingTop', min: 0, max: 16, default: 6 },
            { label: '按钮内边距', css: '.laofan-category-btn', prop: 'paddingTop', min: 2, max: 12, default: 4 },
            { label: '按钮左右内边距', css: '.laofan-category-btn', prop: 'paddingLeft', min: 4, max: 20, default: 10 },
            { label: '按钮间距', css: '.laofan-category-container', prop: 'gap', min: 0, max: 12, default: 4 },
            { section: '笔记卡片' },
            { label: '卡片内边距', css: '.laofan-note-item', prop: 'paddingTop', min: 4, max: 20, default: 11 },
            { label: '卡片间距', css: '.laofan-note-item', prop: 'marginTop', min: 0, max: 8, default: 2 },
            { label: '列表内边距', css: '.laofan-notes-list', prop: 'paddingTop', min: 0, max: 20, default: 6 },
            { label: '列表底部内边距', css: '.laofan-notes-list', prop: 'paddingBottom', min: -20, max: 40, default: 9 },
            { section: '缩略图' },
            { label: '缩略图大小', css: '.laofan-note-thumb', prop: 'width', min: 32, max: 80, default: 41 },
            { section: '底部栏' },
            { label: '底部栏上边距', css: '.laofan-notes-count', prop: 'paddingTop', min: -10, max: 16, default: 4 },
            { label: '底部栏下边距', css: '.laofan-notes-count', prop: 'paddingBottom', min: -100, max: 16, default: -14 },
            { label: '底部栏背景', css: '.laofan-notes-count', prop: 'backgroundColor', type: 'color', default: '#ffffff' },
            { label: '底部栏字体颜色', css: '.laofan-notes-count', prop: 'color', type: 'color', default: '#9aa3b0' },
        ];

        const panel = document.createElement('div');
        panel.className = 'laofan-debug-panel';

        // 标题
        const title = document.createElement('div');
        title.className = 'debug-title';
        title.innerHTML = '<span>调试面板</span>';
        const closeBtn = document.createElement('button');
        closeBtn.className = 'debug-close';
        closeBtn.textContent = '×';
        closeBtn.onclick = () => panel.remove();
        title.appendChild(closeBtn);
        panel.appendChild(title);

        // ===== 日志监控区域 =====
        const logSection = document.createElement('div');
        logSection.className = 'laofan-debug-section';
        logSection.textContent = '📋 链接拦截日志';
        panel.appendChild(logSection);

        const logBox = document.createElement('div');
        logBox.className = 'laofan-debug-log-box';
        logBox.style.cssText = 'background:#1e1e1e;color:#0f0;font-family:monospace;font-size:11px;padding:8px;border-radius:4px;max-height:200px;overflow-y:auto;margin-bottom:8px;border:1px solid #444;';
        logBox.innerHTML = '<div style="color:#888;">[等待日志...]</div>';
        panel.appendChild(logBox);

        // 清空日志按钮
        const clearLogBtn = document.createElement('button');
        clearLogBtn.textContent = '清空日志';
        clearLogBtn.style.cssText = 'background:#666;color:#fff;border:none;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:11px;margin-bottom:12px;';
        clearLogBtn.onclick = () => {
            logBox.innerHTML = '<div style="color:#888;">[日志已清空]</div>';
        };
        panel.appendChild(clearLogBtn);

        // 全局日志函数
        window.laofanDebugLog = (msg, type = 'info') => {
            const time = new Date().toLocaleTimeString('zh-CN', { hour12: false });
            const colors = { info: '#4af', success: '#0f0', warn: '#ff0', error: '#f44' };
            const line = document.createElement('div');
            line.style.color = colors[type] || '#4af';
            line.textContent = `[${time}] ${msg}`;
            logBox.appendChild(line);
            logBox.scrollTop = logBox.scrollHeight;
            console.log('[laofan debug]', msg);
        };

        window.laofanDebugLog('调试面板已启动', 'success');

        // 调试信息


        const currentVals = {};

        items.forEach(item => {
            if (item.section) {
                const sec = document.createElement('div');
                sec.className = 'debug-debug-section laofan-debug-section';
                sec.textContent = item.section;
                panel.appendChild(sec);
                return;
            }

            const row = document.createElement('div');
            row.className = 'laofan-debug-row';

            const label = document.createElement('label');
            label.textContent = item.label;
            row.appendChild(label);

            const key = `${item.css}|${item.prop}`;
            currentVals[key] = item.default;

            if (item.type === 'color') {
                // 颜色选择器
                const colorInput = document.createElement('input');
                colorInput.type = 'color';
                colorInput.value = item.default;
                colorInput.style.width = '50px';
                colorInput.style.height = '28px';
                colorInput.style.border = '1px solid #ddd';
                colorInput.style.borderRadius = '4px';
                colorInput.style.cursor = 'pointer';
                colorInput.style.padding = '2px';
                row.appendChild(colorInput);

                const colorVal = document.createElement('span');
                colorVal.className = 'debug-val';
                colorVal.textContent = item.default;
                colorVal.style.width = '60px';
                colorVal.style.fontSize = '10px';
                row.appendChild(colorVal);

                colorInput.oninput = () => {
                    const v = colorInput.value;
                    colorVal.textContent = v;
                    currentVals[key] = v;
                    document.querySelectorAll(item.css).forEach(el => {
                        el.style[item.prop] = v;
                    });
                };
            } else {
                // 范围滑块
                const slider = document.createElement('input');
                slider.type = 'range';
                slider.min = item.min;
                slider.max = item.max;
                slider.step = 1;
                slider.value = item.default;
                row.appendChild(slider);

                const valSpan = document.createElement('span');
                valSpan.className = 'debug-val';
                valSpan.textContent = item.default;
                row.appendChild(valSpan);

                const unitSpan = document.createElement('span');
                unitSpan.className = 'debug-unit';
                unitSpan.textContent = 'px';
                row.appendChild(unitSpan);

                slider.oninput = () => {
                    const v = slider.value;
                    valSpan.textContent = v;
                    currentVals[key] = parseInt(v);
                    document.querySelectorAll(item.css).forEach(el => {
                        if (item.prop === 'width') {
                            el.style.width = v + 'px';
                            el.style.height = v + 'px';
                        } else {
                            el.style[item.prop] = v + 'px';
                        }
                    });
                };
            }

            panel.appendChild(row);
        });

        // 复制按钮
        const copyBtn = document.createElement('button');
        copyBtn.className = 'laofan-debug-copy';
        copyBtn.textContent = '复制 CSS 到剪贴板';
        copyBtn.onclick = () => {
            const lines = [];
            items.forEach(item => {
                if (item.section) return;
                const key = `${item.css}|${item.prop}`;
                if (currentVals[key] !== item.default) {
                    if (item.type === 'color') {
                        lines.push(`${item.css} { ${item.prop}: ${currentVals[key]}; }`);
                    } else {
                        lines.push(`${item.css} { ${item.prop}: ${currentVals[key]}px; }`);
                    }
                }
            });
            if (lines.length === 0) {
                new Notice('没有修改任何值');
                return;
            }
            navigator.clipboard.writeText(lines.join('\n'));
            new Notice(`已复制 ${lines.length} 条 CSS`);
        };
        panel.appendChild(copyBtn);

        document.body.appendChild(panel);
    }

    formatDate(date) {
        const now = new Date();
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const nowYear = now.getFullYear();
        const nowMonth = now.getMonth() + 1;
        const nowDay = now.getDate();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        // 今天：显示具体时间
        if (year === nowYear && month === nowMonth && day === nowDay) {
            return `${month}-${day} ${hours}:${minutes}`;
        }
        
        // 昨天
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (year === yesterday.getFullYear() && month === yesterday.getMonth() + 1 && day === yesterday.getDate()) {
            return `昨天 ${hours}:${minutes}`;
        }
        
        // 今年：显示 月-日 时间
        if (year === nowYear) {
            return `${month}-${day} ${hours}:${minutes}`;
        }
        
        // 往年
        return `${year}-${month}-${day} ${hours}:${minutes}`;
    }

    async createNewNote() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        const baseFileName = `新笔记-${dateStr}`;
        let fileName = `${baseFileName}.md`;
        let filePath = fileName;
        
        // 检查文件是否已存在，如果存在则添加序号
        let counter = 1;
        while (this.app.vault.getAbstractFileByPath(filePath)) {
            fileName = `${baseFileName}-${counter}.md`;
            filePath = fileName;
            counter++;
        }
        
        try {
            const newFile = await this.app.vault.create(filePath, '');
            await this.loadFilesData();
            this.renderList();
            // 滚动到列表顶部，确保新笔记显示在最顶部
            this.listContainer.scrollTop = 0;
            // 在当前标签页打开新创建的笔记
            await this.app.workspace.openLinkText(filePath, '', false);
        } catch (error) {
            console.error('创建笔记失败:', error);
        }
    }

    // ========== 多选相关方法 ==========

    // 时间分组
    groupByTime(items) {
        const todayStart = this._getTodayStart();
        const weekStart = this._getWeekStart();

        const groups = [];
        const todayItems = [];
        const weekItems = [];
        const olderItems = [];

        for (const item of items) {
            const m = item.mtime;
            if (m >= todayStart) todayItems.push(item);
            else if (m >= weekStart) weekItems.push(item);
            else olderItems.push(item);
        }
        if (todayItems.length) groups.push({ key: 'today', items: todayItems });
        if (weekItems.length)  groups.push({ key: 'week',  items: weekItems });
        if (olderItems.length) groups.push({ key: 'older', items: olderItems });
        return groups;
    }

    // 辅助：今天 0 点时间戳
    _getTodayStart() {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    }
    _getWeekStart() {
        return this._getTodayStart() - 7 * 24 * 3600 * 1000;
    }

    // 分组标题文本
    _getGroupLabelText(key, count) {
        if (key === 'viewed-today') return '今日已看';
        if (key === 'today') return '📅 今天';
        if (key === 'week')  return '📆 本周';
        return '📁 更早';
    }
    
    // 创建单个笔记项的 DOM（纯构建，不自动 append）
    // 布局：左 [复选框] 右 [标题 / 描述 + 封面 / 标签 + 时间]
    createNoteItemDOM(item, index) {
        const el = (cls = '') => {
            const div = document.createElement('div');
            if (cls) div.className = cls;
            return div;
        };
        const noteItem = el('laofan-note-item');
        noteItem.setAttribute('data-file-path', item.file.path);
        const lastViewed = this.todayViews?.get(item.file.path);
        if (lastViewed) noteItem.classList.add('laofan-note-viewed-today');
        
        // --- 多选复选框 ---
        const selectCheckbox = el('laofan-note-select-checkbox');
        selectCheckbox.setAttribute('data-file-path', item.file.path);
        if (this.selectedFiles.has(item.file.path)) {
            selectCheckbox.classList.add('laofan-note-select-checked');
        }
        selectCheckbox.addEventListener('click', (e) => {
            e.stopPropagation(); e.preventDefault();
            this.lastClickedFile = item.file.path;
            this.toggleFileSelection(item.file.path);
            this.refreshSelectionUI();
        });
        noteItem.appendChild(selectCheckbox);
        
        // --- 右侧主内容 ---
        const mainCol = el('laofan-note-main');
        
        // 标题行
        const titleEl = el('laofan-note-title');
        titleEl.textContent = item.basename;
        if (this.searchQuery) {
            this.highlightText(titleEl, item.basename, this.searchQuery);
        }
        if (this.plugin && this.plugin.isAiGeneratedFile(item.file)) {
            const aiBadge = el('laofan-ai-badge');
            aiBadge.textContent = 'AI';
            aiBadge.title = '此笔记由 AI 生成（frontmatter: ai: true）';
            titleEl.appendChild(aiBadge);
        }
        mainCol.appendChild(titleEl);
        
        // 搜索或查看今日记录时显示目录
        if (this.searchQuery || this.showTodayViewed) {
            const folderPath = item.file.parent ? item.file.parent.path : '';
            if (folderPath) {
                const folderEl = el('laofan-note-folder');
                folderEl.textContent = '📁 ' + folderPath;
                folderEl.addEventListener('click', event => event.stopPropagation());
                mainCol.appendChild(folderEl);
            }
        }
        
        // 描述+封面行
        const descRow = el('laofan-note-desc-row');
        const descWrap = el('laofan-note-desc-wrap');
        const contentPreview = this.getContentPreview(item.content);
        if (contentPreview) {
            const contentEl = el('laofan-note-desc');
            contentEl.textContent = contentPreview;
            if (this.searchQuery) {
                this.highlightText(contentEl, contentPreview, this.searchQuery);
            }
            descWrap.appendChild(contentEl);
        }
        descRow.appendChild(descWrap);
        
        // 缩略图（右侧）
        const firstImageUrl = this.getFirstImageUrl(item.content);
        const firstFileLink = this.getFirstFileLink(item.content);
        const hasFile = firstFileLink !== null;
        const hasImage = firstImageUrl !== null;
        
        // 获取文件扩展名
        let fileExt = '';
        if (firstFileLink) {
            let fp = firstFileLink.startsWith('internal:') ? firstFileLink.substring(9) : firstFileLink;
            fileExt = fp.split('.').pop().toLowerCase().split('|')[0].trim();
        }
        if (firstImageUrl) {
            let ip = firstImageUrl.startsWith('internal:') ? firstImageUrl.substring(9) : firstImageUrl;
            fileExt = ip.split('.').pop().toLowerCase().split('|')[0].trim();
        }
        
        if (this.showThumbnails && (hasImage || hasFile)) {
            const thumb = el('laofan-note-thumb');
            
            if (hasImage) {
                // 图片缩略图
                thumb.classList.add('laofan-note-thumb-img');
                const imgEl = document.createElement('img');
                let imageSrc = firstImageUrl;
                if (firstImageUrl.startsWith('internal:')) {
                    const linktext = firstImageUrl.substring(9).split('|')[0].trim();
                    const imageFile = this.app.metadataCache.getFirstLinkpathDest(linktext, item.file.path);
                    if (imageFile) imageSrc = this.app.vault.adapter.getResourcePath(imageFile.path);
                }
                imgEl.src = imageSrc;
                imgEl.onerror = function() { this.style.display = 'none'; };
                // 图片加载失败的后备 SVG（黄色山水图标）
                thumb.innerHTML = SVG_THUMB_IMAGE;
                // 图片加载成功后会覆盖 innerHTML
                thumb.appendChild(imgEl);
            } else {
                // 文件：根据扩展名选择 SVG 图标
                let svgIcon = SVG_THUMB_FOLDER;
                
                if (fileExt && ARCHIVE_EXTENSIONS.includes(fileExt)) {
                    svgIcon = SVG_THUMB_ARCHIVE;
                } else if (fileExt && SHEET_EXTENSIONS.includes(fileExt)) {
                    svgIcon = SVG_THUMB_SHEET;
                } else if (fileExt && DOC_EXTENSIONS.includes(fileExt)) {
                    svgIcon = SVG_THUMB_DOC;
                } else if (fileExt && SLIDE_EXTENSIONS.includes(fileExt)) {
                    svgIcon = SVG_THUMB_SLIDE;
                } else if (fileExt && AUDIO_EXTENSIONS.includes(fileExt)) {
                    svgIcon = SVG_THUMB_AUDIO;
                } else if (fileExt && CODE_EXTENSIONS.includes(fileExt)) {
                    svgIcon = SVG_THUMB_CODE;
                } else if (fileExt && TEXT_EXTENSIONS.includes(fileExt)) {
                    svgIcon = SVG_THUMB_TEXT;
                }
                thumb.classList.add('laofan-note-thumb-file');
                thumb.innerHTML = svgIcon;
            }
            descRow.appendChild(thumb);
        }
        
        mainCol.appendChild(descRow);
        
        // 标签 + 时间行
        const infoBar = el('laofan-note-info-bar');
        const tagsContainer = el('laofan-note-tags-container');
        if (item.tags && item.tags.length > 0) {
            const maxTags = this.maxTagsDisplay || 3;
            item.tags.slice(0, maxTags).forEach((tag) => {
                const tagEl = document.createElement('span');
                tagEl.className = 'laofan-note-tag-item';
                tagEl.textContent = tag;
                tagEl.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.selectedTag = tag;
                    this.resetPagination();
                    this.renderList();
                    this.searchInput.focus();
                });
                tagsContainer.appendChild(tagEl);
            });
        }
        // 右侧容器（时间）
        const rightInfo = el('laofan-note-right-info');
        const timeContainer = el('laofan-note-time-container');
        timeContainer.textContent = this.showTodayViewed && lastViewed
            ? new Date(lastViewed).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
            : this.formatDate(new Date(item.mtime));
        rightInfo.appendChild(timeContainer);
        infoBar.appendChild(tagsContainer);
        infoBar.appendChild(rightInfo);
        mainCol.appendChild(infoBar);
        
        noteItem.appendChild(mainCol);
        
        // Tooltip
        if (this.showTimeTooltip && item.ctime && item.mtime) {
            const fmt = (ts) => {
                const d = new Date(ts);
                const pad = (n) => String(n).padStart(2, '0');
                return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
            };
            let tooltipText = `创建于 ${fmt(item.ctime)}\n最后修改于 ${fmt(item.mtime)}`;
            if (this.searchQuery) {
                const folderPath = item.file.parent ? item.file.parent.path : '';
                if (folderPath) tooltipText += `\n📁 ${folderPath}`;
            }
            setTooltip(noteItem, tooltipText, { placement: 'right' });
        }
        
        // ===== 事件（手机端快速点击优化）=====
        noteItem.addEventListener('click', async (e) => {
            const isCtrl = Keymap.isModEvent(e);
            const isShift = e.shiftKey;
            if (isCtrl) {
                this.toggleFileSelection(item.file.path);
                this.lastClickedFile = item.file.path;
                this.refreshSelectionUI();
                return;
            }
            if (isShift && this.lastClickedFile) {
                this.rangeSelectFiles(this.lastClickedFile, item.file.path);
                this.refreshSelectionUI();
                return;
            }
            this.selectedFiles.clear();
            this.lastClickedFile = item.file.path;
            this.refreshSelectionUI();
            this.shouldAutoScroll = false;

            try {
                const file = item.file;
                let targetLeaf = this.findLeafWithFile(file)
                    || this.app.workspace.getLeaf(false)
                    || this.app.workspace.getLeaf(true);
                if (!targetLeaf) {
                    this.app.workspace.openLinkText('', file.path);
                    return;
                }
                if (targetLeaf.getViewState()?.type === 'laofan-notes-list') {
                    targetLeaf = this.app.workspace.getLeaf(true) || targetLeaf;
                }
                this.currentLeaf = targetLeaf;
                await targetLeaf.openFile(file);
                this.app.workspace.setActiveLeaf(targetLeaf);
                this.updateActiveNoteState();
            } catch (err) {
                console.error('[Laofan] 打开笔记失败:', err);
                new Notice('打开笔记失败');
            }
        });

        noteItem.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const file = item.file;
            if (!this.selectedFiles.has(file.path)) {
                this.selectedFiles.clear();
                this.selectedFiles.add(file.path);
                this.lastClickedFile = file.path;
                this.refreshSelectionUI();
            }
            const selectedCount = this.selectedFiles.size;
            const menu = new Menu(this.app);
            if (selectedCount === 1) {
                menu.addItem((mi) => mi.setTitle('在新标签中打开').setIcon('file-plus')
                    .onClick(() => this.app.workspace.openLinkText(file.path, '', false)));
                menu.addSeparator();
                menu.addItem((mi) => mi.setTitle('移动到...').setIcon('folder-input')
                    .onClick(() => this.moveSingleNote(file)));
                menu.addItem((mi) => mi.setTitle('删除').setIcon('trash')
                    .onClick(async () => {
                        await this.deleteSingleNoteWithAttachments(file);
                        await this.loadFilesData();
                        this.resetPagination();
                        this.renderList();
                    }));
            } else {
                const selectedPaths = Array.from(this.selectedFiles);
                const sf = selectedPaths.map(p => this.allFilesData.find(d => d.file.path === p)).filter(Boolean);
                menu.addItem((mi) => mi.setTitle(`删除选中的 ${selectedCount} 篇笔记`).setIcon('trash')
                    .onClick(async () => {
                        new BatchDeleteModal(this.app, selectedCount, async () => {
                            await this.deleteMultipleNotes(sf);
                            await this.loadFilesData();
                            this.resetPagination();
                            this.renderList();
                        }).open();
                    }));
                menu.addItem((mi) => mi.setTitle(`移动选中的 ${selectedCount} 篇笔记到...`).setIcon('folder-input')
                    .onClick(() => this.moveMultipleNotes(sf)));
            }
            this.app.workspace.trigger('file-menu', menu, file, 'link-context-menu');
            menu.showAtPosition({ x: e.clientX, y: e.clientY });
        });
        
        return noteItem;
    }

    // 切换单个文件的选择状态
    toggleFileSelection(filePath) {
        if (this.selectedFiles.has(filePath)) {
            this.selectedFiles.delete(filePath);
        } else {
            this.selectedFiles.add(filePath);
        }
    }

    // 范围选择（从 fromPath 到 toPath 之间在 filteredFiles 中的所有笔记）
    rangeSelectFiles(fromPath, toPath) {
        // 找到 from 和 to 在 filteredFiles 中的索引
        let fromIdx = -1;
        let toIdx = -1;
        for (let i = 0; i < this.filteredFiles.length; i++) {
            if (this.filteredFiles[i].file.path === fromPath) fromIdx = i;
            if (this.filteredFiles[i].file.path === toPath) toIdx = i;
        }
        if (fromIdx === -1 || toIdx === -1) return;

        // 确保 fromIdx <= toIdx
        if (fromIdx > toIdx) {
            [fromIdx, toIdx] = [toIdx, fromIdx];
        }

        // 清空选中并添加范围内的所有文件
        this.selectedFiles.clear();
        for (let i = fromIdx; i <= toIdx; i++) {
            this.selectedFiles.add(this.filteredFiles[i].file.path);
        }
    }

    // 刷新选中状态的 UI（复选框 + CSS 类），不重渲染整个列表
    refreshSelectionUI() {
        if (!this.listContainer) return;
        const allNoteItems = this.listContainer.querySelectorAll('.laofan-note-item');
        allNoteItems.forEach(item => {
            const filePath = item.getAttribute('data-file-path');
            const checkbox = item.querySelector('.laofan-note-select-checkbox');
            if (this.selectedFiles.has(filePath)) {
                item.classList.add('laofan-note-item-selected');
                if (checkbox) checkbox.classList.add('laofan-note-select-checked');
            } else {
                item.classList.remove('laofan-note-item-selected');
                if (checkbox) checkbox.classList.remove('laofan-note-select-checked');
            }
        });
        this.updateActiveNoteState();
    }

    // 删除单条笔记（带附件提示）
    async deleteSingleNoteWithAttachments(file) {
        return this.plugin.deleteFileWithAttachments(file);
    }

    // 批量删除选中笔记
    async deleteMultipleNotes(fileDataArray) {
        let deletedCount = 0;
        for (const item of fileDataArray) {
            if (!item || !item.file) continue;
            try {
                if (await this.plugin.trashFile(item.file)) deletedCount++;
            } catch (e) {
                console.error('删除笔记失败:', item.file.path, e);
            }
        }
        new Notice(`已删除 ${deletedCount} 篇笔记`);
    }

    // 移动单条笔记
    moveSingleNote(file) {
        this.plugin.promptMoveVaultFile(file, async () => {
            await this.loadFilesData();
            this.resetPagination();
            this.renderList();
        });
    }

    // 批量移动选中笔记
    moveMultipleNotes(fileDataArray) {
        new FolderPickerModal(this.app, async (targetPath) => {
            let movedCount = 0;
            for (const item of fileDataArray) {
                if (!item || !item.file) continue;
                const file = item.file;
                if (targetPath === file.parent?.path || (targetPath === '' && file.parent?.path === '/')) {
                    continue; // 已在目标文件夹，跳过
                }
                const destPath = targetPath ? `${targetPath}/${file.name}` : file.name;
                let finalPath = destPath;
                let counter = 1;
                while (this.app.vault.getAbstractFileByPath(finalPath)) {
                    finalPath = targetPath
                        ? `${targetPath}/${file.basename}_${counter}.${file.extension}`
                        : `${file.basename}_${counter}.${file.extension}`;
                    counter++;
                }
                try {
                    await this.app.vault.rename(file, finalPath);
                    movedCount++;
                } catch (e) {
                    console.error('移动笔记失败:', file.path, e);
                }
            }
            new Notice(`已移动 ${movedCount} 篇笔记到 ${targetPath || '根目录'}`);
            await this.loadFilesData();
            this.resetPagination();
            this.renderList();
        }).open();
    }

    async onClose() {
        this._fileLoad = null;
        clearTimeout(this._vaultRefreshTimer);
        if (this.plugin._storageAnchor === this.notesCountEl) this.plugin._closeStorageDetail?.();
        // 清理工作
        if (this.closeDropdownHandler) {
            document.removeEventListener('click', this.closeDropdownHandler);
        }
    }
}

// ========== 笔记详情视图（右侧边栏） ==========
function getAbsoluteVaultPath(app, relativePath) {
    const path = app.vault.adapter.getFullPath?.(relativePath);
    return path && Platform.isWin ? path.replace(/\//g, '\\') : path;
}

function addVaultCopyPathMenu(app, menu, file) {
    const absolutePathAvailable = typeof app.vault.adapter.getFullPath === 'function';
    const entries = [
        ['Obsidian URL', 'link', () => app.getObsidianUrl?.(file)
            ?? `obsidian://open?vault=${encodeURIComponent(app.vault.getName())}&file=${encodeURIComponent(file.path)}`],
        ['基于库的相对路径', 'vault', () => file.path]
    ];
    if (absolutePathAvailable) {
        entries.push(['绝对路径', 'hard-drive', () => getAbsoluteVaultPath(app, file.path)]);
    }

    const addEntries = target => {
        for (const [title, icon, getPath] of entries) {
            target.addItem(item => item.setTitle(title).setIcon(icon).onClick(async () => {
                    if (app.vault.getAbstractFileByPath(file.path) !== file) {
                        new Notice('文件已移动或删除');
                        return;
                    }
                    const path = getPath();
                    if (!path) {
                        new Notice('无法获取文件路径');
                        return;
                    }
                    try {
                        await navigator.clipboard.writeText(path);
                        new Notice('已复制路径');
                    } catch (error) {
                        console.error('复制路径失败:', error);
                        new Notice('无法写入剪贴板');
                    }
                }));
        }
    };
    let submenu;
    menu.addItem(item => {
        item.setTitle('复制路径').setIcon('clipboard');
        submenu = item.setSubmenu?.();
        if (!submenu) item.setDisabled(true);
    });
    addEntries(submenu || menu);
}


function getActiveHtmlPreviewPath(workspace, leaf = workspace.activeLeaf) {
    const activeState = leaf?.getViewState();
    // Sidebar focus keeps the selection of the most recent editor tab.
    const isEditor = leaf?.getRoot?.() === workspace.rootSplit;
    const state = activeState?.type === HTML_PREVIEW_VIEW_TYPE || isEditor
        ? activeState
        : workspace.getMostRecentLeaf?.(workspace.rootSplit)?.getViewState();
    if (state?.type !== HTML_PREVIEW_VIEW_TYPE) return null;
    return state.state?.file ?? state.state?.path ?? null;
}

class HtmlListView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
    }

    getViewType() {
        return HTML_LIST_VIEW_TYPE;
    }

    getDisplayText() {
        return 'HTML 列表';
    }

    getIcon() {
        return 'code';
    }

    isHtml(file) {
        return file instanceof TFile && /^html?$/i.test(file.extension);
    }

    async onOpen() {
        const { contentEl } = this;
        contentEl.empty();
        const container = contentEl.createDiv('laofan-html-list-view');
        this.search = container.createEl('input', {
            type: 'search',
            attr: { placeholder: '搜索 HTML 文件名或路径', 'aria-label': '搜索 HTML 文件名或路径' }
        });
        this.results = container.createDiv('laofan-html-list-results');
        this.stats = container.createDiv({ cls: 'laofan-html-list-stats', attr: { role: 'status' } });
        this.rows = new Map();
        this.search.addEventListener('input', () => this.renderFiles());

        const { workspace } = this.app;
        this.registerEvent(workspace.on('active-leaf-change', leaf => this.syncActivePreview(leaf)));
        this.registerEvent(workspace.on('layout-change', () => this.syncActivePreview()));

        const refresh = () => {
            clearTimeout(this.refreshTimer);
            this.refreshTimer = setTimeout(() => this.renderFiles(), 100);
        };
        const vault = this.app.vault;
        this.registerEvent(vault.on('create', file => { if (this.isHtml(file)) refresh(); }));
        this.registerEvent(vault.on('modify', file => { if (this.isHtml(file)) refresh(); }));
        this.registerEvent(vault.on('delete', file => {
            if (file instanceof TFolder || this.isHtml(file)) refresh();
        }));
        this.registerEvent(vault.on('rename', (file, oldPath) => {
            if (file instanceof TFolder || this.isHtml(file) || /\.html?$/i.test(oldPath)) refresh();
        }));
        this.renderFiles();
    }

    renderFiles() {
        const query = this.search.value.trim().toLowerCase();
        const allFiles = this.app.vault.getFiles().filter(file => this.isHtml(file));
        const files = allFiles.filter(file => file.path.toLowerCase().includes(query))
            .sort((a, b) => b.stat.mtime - a.stat.mtime || a.path.localeCompare(b.path, 'zh-CN'));
        const folders = new Set(files.map(file => file.parent?.path).filter(path => path && path !== '/'));
        const size = files.reduce((total, file) => total + (file.stat?.size ?? 0), 0);
        const count = query ? `找到 ${files.length} / ${allFiles.length} 个 HTML` : `共 ${files.length} 个 HTML`;
        this.stats.setText(`${count} · ${folders.size} 个目录 · ${this.plugin._formatFileSize(size)}`);
        this.stats.title = this.stats.textContent;

        const { results } = this;
        results.empty();
        this.rows.clear();
        this.highlightedRow = null;
        if (!files.length) {
            results.createDiv({ cls: 'laofan-html-list-empty', text: query ? '没有匹配的 HTML 文件' : '库内没有 HTML 文件' });
            return;
        }

        for (const file of files) {
            const row = results.createEl('button', {
                cls: 'laofan-html-list-row',
                attr: { type: 'button', title: file.path }
            });
            this.rows.set(file.path, row);
            row.createSpan({ cls: 'laofan-html-list-name', text: file.name });
            if (this.plugin.isAiGeneratedFile(file)) {
                row.createSpan({
                    cls: 'laofan-ai-badge laofan-html-ai-badge',
                    text: 'AI',
                    attr: { title: '此 HTML 由 AI / 脚本生成' }
                });
            }
            row.createSpan({ cls: 'laofan-html-list-path', text: file.parent?.path === '/' ? '库根目录' : file.parent?.path });
            const openInBrowser = () => this.plugin.openHtmlInBrowser(file);
            row.addEventListener('click', event => {
                clearTimeout(this.previewClickTimer);
                if (!Platform.isDesktopApp || event.detail === 0) {
                    void this.openPreview(file);
                } else if (event.detail === 1) {
                    // Wait for a possible second click before opening the internal preview.
                    this.previewClickTimer = setTimeout(() => this.openPreview(file), HTML_DOUBLE_CLICK_DELAY);
                }
            });
            if (Platform.isDesktopApp) {
                row.addEventListener('dblclick', event => {
                    event.preventDefault();
                    clearTimeout(this.previewClickTimer);
                    void openInBrowser();
                });
            }
            row.addEventListener('contextmenu', event => {
                event.preventDefault();
                clearTimeout(this.previewClickTimer);
                const menu = new Menu(this.app);
                addVaultCopyPathMenu(this.app, menu, file);
                menu.addSeparator();
                if (Platform.isDesktopApp) {
                    menu.addItem(item => item.setTitle('在系统资源管理器中显示').setIcon('folder-open')
                        .onClick(() => this.runFileAction(file, () => {
                            const { shell } = require('electron');
                            shell.showItemInFolder(this.app.vault.adapter.getFullPath(file.path));
                        })));
                }
                menu.addItem(item => item.setTitle('在 Obsidian 文件列表中定位').setIcon('locate-fixed')
                    .onClick(() => this.runFileAction(file, () => this.revealHtml(file))));
                if (Platform.isDesktopApp) {
                    menu.addItem(item => item.setTitle('用浏览器打开').setIcon('external-link')
                        .onClick(openInBrowser));
                }
                menu.addSeparator();
                menu.addItem(item => item.setTitle('删除').setIcon('trash-2')
                    .onClick(() => this.runFileAction(file, () => this.plugin.confirmTrashVaultFile(file))));
                menu.showAtMouseEvent(event);
            });
        }
        this.syncActivePreview();
    }

    syncActivePreview(leaf) {
        const path = getActiveHtmlPreviewPath(this.app.workspace, leaf);
        const row = this.rows.get(path);
        if (row === this.highlightedRow) return;
        this.highlightedRow?.removeAttribute('aria-current');
        row?.setAttribute('aria-current', 'true');
        this.highlightedRow = row;
    }

    async runFileAction(file, action) {
        if (!this.isHtml(file) || this.app.vault.getAbstractFileByPath(file.path) !== file) {
            new Notice('HTML 文件已移动或删除');
            return;
        }
        try {
            await action();
        } catch (error) {
            console.error('HTML 文件操作失败:', error);
            new Notice('无法完成 HTML 文件操作');
        }
    }

    openPreview(file) {
        return this.runFileAction(file, async () => {
            const { workspace } = this.app;
            let leaf = workspace.getLeavesOfType(HTML_PREVIEW_VIEW_TYPE)
                .find(candidate => {
                    const state = candidate.getViewState().state;
                    return (state?.file ?? state?.path) === file.path;
                });
            const existing = Boolean(leaf);
            if (!leaf) {
                leaf = workspace.getLeaf('tab');
                await leaf.setViewState({ type: HTML_PREVIEW_VIEW_TYPE, state: { file: file.path }, active: true });
            }
            await workspace.revealLeaf(leaf);
            if (existing) await leaf.view.refreshPreview();
            // Revealing a preview can leave the previously active editor selected.
            workspace.setActiveLeaf(leaf, { focus: false });
            this.syncActivePreview(leaf);
        });
    }

    async revealHtml(file) {
        const { workspace } = this.app;
        const leaf = workspace.getLeavesOfType('file-explorer')[0];
        if (leaf) await workspace.revealLeaf(leaf);
        const view = leaf?.view;
        const explorer = view?.revealInFolder
            ? view
            : this.app.internalPlugins?.plugins?.['file-explorer']?.instance;
        if (typeof explorer?.revealInFolder !== 'function') {
            new Notice('请先启用 Obsidian 的文件列表核心插件');
            return;
        }

        await explorer.revealInFolder(file);
        const fileView = workspace.getLeavesOfType('file-explorer')[0]?.view || view;
        // The native explorer virtualizes rows and may mount the target during the next frame.
        const container = fileView?.containerEl;
        if (!container) return;
        const win = container.ownerDocument.defaultView;
        await new Promise(resolve => win.requestAnimationFrame(resolve));
        const fileItem = fileView.fileItems?.[file.path]?.selfEl;
        const fileRow = fileItem?.isConnected ? fileItem : container.querySelector(
            `.nav-file-title[data-path="${win.CSS.escape(file.path)}"]`
        );
        if (fileRow) {
            this.highlightExplorerRow(fileRow);
            return;
        }

        const folder = file.parent;
        if (folder && !folder.isRoot()) {
            await explorer.revealInFolder(folder);
            const folderItem = fileView.fileItems?.[folder.path];
            if (folderItem?.collapsed) folderItem.toggleCollapsed?.(false);
            await new Promise(resolve => win.requestAnimationFrame(resolve));
            const folderRow = container.querySelector(
                `.nav-folder-title[data-path="${win.CSS.escape(folder.path)}"]`
            );
            if (folderRow) this.highlightExplorerRow(folderRow);
        }
        new Notice('文件树未显示这个 HTML，已尝试定位到所在目录。可在「文件与链接」中开启「显示所有文件类型」。');
    }

    highlightExplorerRow(row) {
        const container = row.closest('.workspace-leaf-content');
        container?.querySelectorAll('.laofan-html-reveal-highlight')
            .forEach(element => element.classList.remove('laofan-html-reveal-highlight'));
        row.classList.remove('laofan-html-reveal-highlight');
        // Restart the highlight when revealing the same file again.
        void row.offsetWidth;
        row.classList.add('laofan-html-reveal-highlight');
        row.addEventListener('animationend', () => row.classList.remove('laofan-html-reveal-highlight'), { once: true });
    }

    async onClose() {
        clearTimeout(this.refreshTimer);
        clearTimeout(this.previewClickTimer);
        this.contentEl.empty();
    }
}

class HtmlPreviewView extends FileView {
    renderId = 0;

    getViewType() { return HTML_PREVIEW_VIEW_TYPE; }
    getDisplayText() { return this.file?.name || 'HTML 预览'; }
    getIcon() { return 'code'; }
    canAcceptExtension(extension) { return /^html?$/i.test(extension); }

    async setState(state, result) {
        // Older workspace layouts store the preview as `path`.
        const path = state?.file ?? state?.path;
        const htmlPath = typeof path === 'string' && /\.html?$/i.test(path) ? path : '';
        await super.setState({ ...state, file: htmlPath }, result);
    }

    onload() {
        super.onload();
        const { vault, workspace } = this.app;
        this.registerEvent(vault.on('modify', file => {
            if (file === this.file) void this.refreshPreview();
        }));
        this.registerEvent(workspace.on('active-leaf-change', leaf => {
            if (leaf === this.leaf) void this.refreshPreview();
        }));
    }

    onLoadFile() {
        return this.refreshPreview();
    }

    async refreshPreview() {
        const file = this.file;
        if (!file) return;
        const renderId = ++this.renderId;
        const { contentEl } = this;
        const vault = this.app.vault;

        try {
            const html = await vault.read(file);
            if (renderId !== this.renderId) return;
            const baseUrl = new URL('./', vault.getResourcePath(file));
            const baseHref = baseUrl.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
            const local = "app: file: capacitor:";
            const policy = `default-src 'none'; img-src ${local} data:; style-src 'unsafe-inline' ${local}; font-src ${local} data:; media-src ${local} data:; form-action 'none'`;
            // The policy and base precede any markup from the vault file.
            const document = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><base href="${baseHref}">${html}`;
            if (!this.frame) {
                contentEl.empty();
                this.frame = contentEl.createEl('iframe', {
                    cls: 'laofan-html-preview-frame',
                    attr: { sandbox: '', title: file.name, referrerpolicy: 'no-referrer' }
                });
            }
            this.frame.title = file.name;
            if (this.frame.srcdoc !== document) this.frame.srcdoc = document;
        } catch (error) {
            if (renderId !== this.renderId) return;
            console.error('HTML 预览加载失败:', error);
            this.frame = null;
            contentEl.empty();
            contentEl.createDiv({ cls: 'laofan-html-list-empty', text: '无法加载 HTML 文件' });
        }
    }

    async onUnloadFile() {
        this.renderId++;
        this.frame = null;
        this.contentEl.empty();
    }
}

class NoteInfoView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
    }

    getViewType() { return NOTE_INFO_VIEW_TYPE; }
    getDisplayText() { return '笔记详情'; }
    getIcon() { return 'file-text'; }

    async onOpen() {
        const container = this.containerEl.children[1];
        container.empty();
        container.addClass('laofan-note-info-view');
        this.contentEl = container.createDiv('laofan-note-info-content');
        this.currentFile = null;
        this.isEditing = false;
        this._lastUpdateTime = 0;
        this._insertedLinks = new Set(); // 已插入的双链名称
        this._isAiAnalyzing = false; // AI分析中保护锁
        this.renderEmpty();

        // 监听活动文件变化
        this.registerEvent(this.app.workspace.on('file-open', (file) => {
            if (file) {
                if (file !== this.currentFile) {
                    this._insertedLinks.clear();
                }
                this.currentFile = file;
                this.updateForFile(file);
            }
        }));

        // 监听编辑器每次按键（实时更新）
        this.registerEvent(this.app.workspace.on('editor-change', (editor) => {
            if (!this.currentFile) return;
            if (this._isAiAnalyzing) return; // AI分析中跳过DOM重建
            // 设置编辑状态
            this.isEditing = true;
            this._latestEditorContent = editor.getValue();
            this.updateEditingStatus();
            // 防抖：500ms 后更新
            clearTimeout(this._updateTimer);
            this._updateTimer = setTimeout(() => {
                this.isEditing = false;
                if (!this._isAiAnalyzing) {
                    this.updateForFile(this.currentFile);
                }
            }, 500);
        }));

        // 监听文件保存到磁盘
        this.registerEvent(this.app.vault.on('modify', (file) => {
            if (file === this.currentFile) {
                if (this._isAiAnalyzing) return; // AI分析中跳过DOM重建
                clearTimeout(this._saveTimer);
                this._saveTimer = setTimeout(() => {
                    this.isEditing = false;
                    this._latestEditorContent = null;
                    if (!this._isAiAnalyzing) {
                        this.updateForFile(file);
                    }
                }, 300);
            }
        }));

        // 初始化：显示当前活动文件
        const activeFile = this.app.workspace.getActiveFile();
        if (activeFile) {
            this.currentFile = activeFile;
            this.updateForFile(activeFile);
        }
    }

    // 更新编辑状态指示器（不重建整个 DOM）
    updateEditingStatus() {
        const statusEl = this.contentEl?.querySelector('.laofan-info-edit-status');
        if (statusEl) {
            statusEl.textContent = this.isEditing ? '编辑中' : '已保存';
            statusEl.className = 'laofan-info-edit-status ' + (this.isEditing ? 'laofan-status-editing' : 'laofan-status-saved');
        }
        const versionEl = this.contentEl?.querySelector('.laofan-info-version');
        if (versionEl && this.currentFile) {
            const v = this.plugin?.fileVersions?.[this.currentFile.path] || 0.1;
            versionEl.textContent = 'v' + v.toFixed(1);
        }
    }

    renderEmpty() {
        this.contentEl.empty();
        this.contentEl.innerHTML = `
            <div class="laofan-info-empty">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
                <div class="laofan-info-empty-text">打开一篇笔记查看详情</div>
            </div>
        `;
    }

    async updateForFile(file) {
        if (!this.contentEl) return;
        if (!(file instanceof TFile)) return;

        // 计算笔记大小
        let noteSize = 0;
        try {
            const fileStat = await this.app.vault.adapter.stat(file.path);
            noteSize = fileStat ? fileStat.size : 0;
        } catch (e) { /* ignore */ }

        // 统计附件
        const cache = this.app.metadataCache.getFileCache(file);
        let attachSize = 0;
        let attachCount = 0;
        if (cache) {
            const embeds = cache.embeds || [];
            for (const embed of embeds) {
                const link = embed.link;
                if (!link) continue;
                const resolved = this.app.metadataCache.getFirstLinkpathDest(link, file.path);
                if (resolved) {
                    try {
                        const fStat = await this.app.vault.adapter.stat(resolved.path);
                        if (fStat) { attachSize += fStat.size; attachCount++; }
                    } catch (e) { /* ignore */ }
                }
            }
        }

        // 字数统计（优先使用编辑器实时内容）
        const content = this._latestEditorContent || await this.app.vault.cachedRead(file);
        const charCount = content.replace(/\s/g, '').length;
        const wordCount = content.length;

        // 提取标签
        let tags = [];
        if (cache) {
            const cacheTags = cache.tags || [];
            cacheTags.forEach(t => tags.push(t.tag));
            // 也从 frontmatter 提取
            const fm = cache.frontmatter;
            if (fm && fm.tags) {
                const fmTags = Array.isArray(fm.tags) ? fm.tags : [fm.tags];
                fmTags.forEach(t => {
                    const tag = typeof t === 'string' ? (t.startsWith('#') ? t : '#' + t) : '';
                    if (tag && !tags.includes(tag)) tags.push(tag);
                });
            }
        }

        // 查看次数
        const viewCount = this.plugin.viewCounts ? (this.plugin.viewCounts[file.path] || 0) : 0;

        // 时间
        const fmt = (d) => {
            const dd = new Date(d);
            return `${dd.getFullYear()}-${String(dd.getMonth()+1).padStart(2,'0')}-${String(dd.getDate()).padStart(2,'0')} ${String(dd.getHours()).padStart(2,'0')}:${String(dd.getMinutes()).padStart(2,'0')}`;
        };

        const fmtSize = (bytes) => {
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
            if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
            return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
        };

        const tagsHtml = tags.length > 0
            ? `<div class="laofan-info-tags">${tags.map(t => {
                const d = t.startsWith('#') ? t.substring(1) : t;
                return `<span class="laofan-info-tag">${d}</span>`;
              }).join('')}</div>`
            : '<div class="laofan-info-row"><span>标签</span><span style="color:#b0b8c4">无</span></div>';

        const rawPath = file.parent?.path || '';
        const isRoot = !rawPath || rawPath === '/';
        // 面包屑路径（不含根目录）
        const pathParts = isRoot ? [] : rawPath.split('/');
        const breadcrumbHtml = pathParts.length > 0 ? pathParts.map((part, i) => {
            const isLast = i === pathParts.length - 1;
            const fullPath = pathParts.slice(0, i + 1).join('/');
            if (isLast) {
                return `<span class="laofan-breadcrumb-current">${part}</span>`;
            }
            return `<span class="laofan-breadcrumb-item" data-path="${fullPath}">${part}</span><span class="laofan-breadcrumb-sep">›</span>`;
        }).join('') : '<span class="laofan-breadcrumb-current" style="color:#94a3b8">根目录</span>';
        const totalSize = noteSize + attachSize;

        // 状态指示
        const statusText = this.isEditing ? '正在编辑...' : '已保存';
        const statusClass = this.isEditing ? 'laofan-status-editing' : 'laofan-status-saved';

        // 获取双链信息
        let outgoingLinks = []; // 当前笔记链接到的笔记
        let incomingLinks = []; // 链接到当前笔记的笔记

        // 出链：当前笔记中 [[...]] 链接
        if (cache && cache.links) {
            for (const link of cache.links) {
                const resolved = this.app.metadataCache.getFirstLinkpathDest(link.link, file.path);
                if (resolved) {
                    outgoingLinks.push({ file: resolved, display: link.displayText || link.link });
                }
            }
        }
        // 入链：谁链接了当前笔记
        const resolvedLinks = this.app.metadataCache.resolvedLinks;
        for (const [sourcePath, targets] of Object.entries(resolvedLinks)) {
            if (targets[file.path]) {
                const sourceFile = this.app.vault.getAbstractFileByPath(sourcePath);
                if (sourceFile instanceof TFile) {
                    incomingLinks.push(sourceFile);
                }
            }
        }

        this.contentEl.empty();
        const fileVersion = this.plugin?.fileVersions?.[file.path] || 0.1;
        this.contentEl.innerHTML = `
            <div class="laofan-info-header">
                <div class="laofan-info-filename" title="点击复制文件名">
                    ${file.basename}
                    <span class="laofan-info-edit-status ${statusClass}">${statusText}</span>
                    <span class="laofan-info-version">v${fileVersion.toFixed(1)}</span>
                </div>
                <div class="laofan-info-breadcrumb">${breadcrumbHtml}</div>
            </div>
            <div class="laofan-info-section">
                <div class="laofan-info-section-title">🏷️ 标签</div>
                ${tagsHtml}
            </div>
            <div class="laofan-info-section">
                <div class="laofan-info-section-title">🔗 链接</div>
                <div class="laofan-info-links-grid">
                    <div class="laofan-info-link-col">
                        <div class="laofan-info-sub-title">出链 <span class="laofan-info-link-count">${outgoingLinks.length}</span></div>
                        ${outgoingLinks.length > 0 
                            ? outgoingLinks.map(l => `<div class="laofan-info-link-item" data-path="${l.file.path}">${l.file.basename}</div>`).join('')
                            : '<div class="laofan-info-no-link">无</div>'}
                    </div>
                    <div class="laofan-info-link-col">
                        <div class="laofan-info-sub-title">入链 <span class="laofan-info-link-count">${incomingLinks.length}</span></div>
                        ${incomingLinks.length > 0 
                            ? incomingLinks.map(f => `<div class="laofan-info-link-item" data-path="${f.path}">${f.basename}</div>`).join('')
                            : '<div class="laofan-info-no-link">无</div>'}
                    </div>
                </div>
            </div>
            <div class="laofan-info-section">
                <div class="laofan-info-section-title">📄 笔记信息</div>
                <div class="laofan-info-row-grid">
                    <div class="laofan-info-row"><span>总字符</span><span>${wordCount.toLocaleString()}</span></div>
                    <div class="laofan-info-row"><span>有效字数</span><span>${charCount.toLocaleString()}</span></div>
                </div>
                <div class="laofan-info-row"><span>创建时间</span><span>${fmt(file.stat.ctime)}</span></div>
                <div class="laofan-info-row"><span>修改时间</span><span>${fmt(file.stat.mtime)}</span></div>
                <div class="laofan-info-row"><span>查看次数</span><span>${viewCount} 次</span></div>
            </div>
            <div class="laofan-info-section laofan-info-storage">
                <div class="laofan-info-section-title">📊 存储详情</div>
                <div class="laofan-storage-bar">
                    <div class="laofan-storage-bar-notes" style="width:${totalSize > 0 ? Math.round(noteSize / totalSize * 100) : 100}%"></div>
                    <div class="laofan-storage-bar-attach" style="width:${totalSize > 0 ? Math.round(attachSize / totalSize * 100) : 0}%"></div>
                </div>
                <div class="laofan-storage-row">
                    <span class="laofan-storage-dot laofan-storage-dot-notes"></span>
                    <span>笔记 ${fmtSize(noteSize)}</span>
                    <span class="laofan-storage-pct">${totalSize > 0 ? Math.round(noteSize / totalSize * 100) : 100}%</span>
                </div>
                <div class="laofan-storage-row">
                    <span class="laofan-storage-dot laofan-storage-dot-attach"></span>
                    <span>附件 ${attachCount} 个 · ${fmtSize(attachSize)}</span>
                    <span class="laofan-storage-pct">${totalSize > 0 ? Math.round(attachSize / totalSize * 100) : 0}%</span>
                </div>
                <div class="laofan-storage-total">合计: <span class="laofan-info-total-val">${fmtSize(totalSize)}</span></div>
            </div>
            <div class="laofan-info-section laofan-metadata-section">
                <div class="laofan-info-section-title">📊 元数据快照</div>
                <div class="laofan-info-row"><span>库总笔记</span><span class="laofan-meta-files">-</span></div>
                <div class="laofan-info-row"><span>总打开次数</span><span class="laofan-meta-opens">-</span></div>
                <div class="laofan-info-row"><span>社区插件数</span><span class="laofan-meta-plugins">-</span></div>
                <div class="laofan-info-row laofan-meta-top3-row">
                    <span>TOP 3 高频笔记</span>
                    <div class="laofan-meta-top3-list">-</div>
                </div>
                <div class="laofan-info-row"><span>快照文件</span><span class="laofan-meta-path" style="color:var(--text-accent);cursor:pointer;" title="点击打开">-</span></div>
                <div class="laofan-info-row"><span>最后更新</span><span class="laofan-meta-updated">-</span></div>
                <div style="margin-top:8px;">
                    <button class="laofan-ai-btn laofan-meta-refresh-btn">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
                        刷新元数据快照
                    </button>
                </div>
            </div>
            <div class="laofan-info-section laofan-ai-section">
                <div class="laofan-info-section-title">📎 相同标签笔记</div>
                <div class="laofan-same-tag-search-wrap">
                    <input class="laofan-same-tag-search" type="text" placeholder="🔍 搜索笔记·输入 #标签 搜索标签">
                </div>
                <div class="laofan-same-tag-notes" id="laofan-same-tag-notes">
                    <div class="laofan-ai-loading">扫描中...</div>
                </div>
            </div>
            <div class="laofan-info-section laofan-ai-section">
                <div class="laofan-info-section-title">🤖 AI 智能双链笔记</div>
                <div class="laofan-ai-desc">分析当前笔记内容，推荐相关笔记和标签，一键插入双链</div>
                <div class="laofan-ai-last-time" id="laofan-ai-last-time"></div>
                <div class="laofan-ai-prompt-wrap" id="laofan-ai-prompt-wrap" style="display:none;">
                    <textarea class="laofan-ai-prompt-input" id="laofan-ai-prompt-input" placeholder="可输入额外提示词（选填），如：重点关注技术类笔记、忽略账号密码类..." rows="2"></textarea>
                </div>
                <div class="laofan-ai-recommend" id="laofan-ai-recommend">
                    <div class="laofan-ai-placeholder">点击下方按钮分析关联笔记</div>
                </div>
                <div class="laofan-ai-suggest-tags" id="laofan-ai-suggest-tags"></div>
                <div class="laofan-ai-actions" id="laofan-ai-actions" style="display:none;">
                    <button class="laofan-ai-accept-all" id="laofan-ai-accept-all">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
                        一键采纳全部
                    </button>
                </div>
                <div class="laofan-ai-footer">
                    <button class="laofan-ai-btn" id="laofan-ai-btn">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
                        开始 AI 分析
                    </button>
                    <div class="laofan-ai-tokens" id="laofan-ai-tokens"></div>
                </div>
            </div>
        `;

        // 从插件缓存读取标签计数（避免全量扫描 300+ 文件）
        const tagCounts = this.plugin._tagCounts || {};

        // 更新标签区域，添加数量（显示不带#）
        const tagsSection = this.contentEl.querySelector('.laofan-info-tags');
        if (tagsSection && tags.length > 0) {
            tagsSection.innerHTML = tags.map(t => {
                const displayTag = t.startsWith('#') ? t.substring(1) : t;
                return `<span class="laofan-info-tag" data-tag="${t}">${displayTag} <span class="laofan-info-tag-count">${tagCounts[t] || 0}</span></span>`;
            }).join('');
            // 标签点击 → 在笔记列表中筛选
            tagsSection.querySelectorAll('.laofan-info-tag').forEach(tagEl => {
                tagEl.addEventListener('click', () => {
                    const tagText = tagEl.getAttribute('data-tag');
                    this.filterNotesListByTag(tagText);
                });
            });
        } else if (!tagsSection && tags.length === 0) {
            // no tags, nothing to do
        }

        // 链接点击跳转
        this.contentEl.querySelectorAll('.laofan-info-link-item').forEach(linkEl => {
            linkEl.addEventListener('click', () => {
                const path = linkEl.getAttribute('data-path');
                const targetFile = this.app.vault.getAbstractFileByPath(path);
                if (targetFile instanceof TFile) {
                    this.app.workspace.openLinkText('', path);
                }
            });
        });

        // 面包屑点击事件：在文件管理器中高亮对应目录
        const revealItem = (target) => {
            const fileExplorer = this.app.workspace.getLeavesOfType('file-explorer')[0];
            if (fileExplorer && fileExplorer.view) {
                const explorer = fileExplorer.view;
                // 使用 reveal 方法定位到目标
                if (explorer.revealInFolder) {
                    explorer.revealInFolder(target);
                } else {
                    // fallback: 直接高亮
                    this.app.commands.executeCommandById('file-explorer:reveal-active-file');
                }
                requestAnimationFrame(() => {
                    const container = explorer.containerEl;
                    const activeItem = container.querySelector('.has-focus') || container.querySelector('.is-active');
                    if (activeItem) {
                        activeItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                });
            }
        };
        this.contentEl.querySelectorAll('.laofan-breadcrumb-item').forEach(item => {
            item.addEventListener('click', () => {
                const path = item.getAttribute('data-path');
                const af = this.app.vault.getAbstractFileByPath(path);
                if (af) {
                    revealItem(af);
                }
            });
        });
        const currentEl = this.contentEl.querySelector('.laofan-breadcrumb-current');
        if (currentEl) {
            currentEl.addEventListener('click', () => {
                revealItem(file);
            });
        }

        // 标题点击：复制文件名
        const filenameEl = this.contentEl.querySelector('.laofan-info-filename');
        if (filenameEl) {
            filenameEl.addEventListener('click', () => {
                navigator.clipboard.writeText(file.basename).then(() => {
                    const notice = new Notice('已复制: ' + file.basename, 2000);
                });
            });
        }

        // === AI 推荐功能 ===
        const sameTagContainer = this.contentEl.querySelector('#laofan-same-tag-notes');
        const aiRecommendContainer = this.contentEl.querySelector('#laofan-ai-recommend');
        const aiSuggestTagsContainer = this.contentEl.querySelector('#laofan-ai-suggest-tags');
        const aiBtn = this.contentEl.querySelector('#laofan-ai-btn');
        const aiActions = this.contentEl.querySelector('#laofan-ai-actions');
        const aiAcceptAllBtn = this.contentEl.querySelector('#laofan-ai-accept-all');
        const aiTokensEl = this.contentEl.querySelector('#laofan-ai-tokens');
        const aiLastTimeEl = this.contentEl.querySelector('#laofan-ai-last-time');
        const aiPromptWrap = this.contentEl.querySelector('#laofan-ai-prompt-wrap');
        const aiPromptInput = this.contentEl.querySelector('#laofan-ai-prompt-input');

        // === 元数据快照区域 ===
        this.updateMetadataSection();

        // 刷新按钮点击事件
        const metaRefreshBtn = this.contentEl.querySelector('.laofan-meta-refresh-btn');
        if (metaRefreshBtn) {
            metaRefreshBtn.addEventListener('click', () => {
                metaRefreshBtn.disabled = true;
                metaRefreshBtn.textContent = '刷新中...';
                this.plugin.refreshMetadataSnapshot().finally(() => {
                    metaRefreshBtn.disabled = false;
                    metaRefreshBtn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg> 刷新元数据快照`;
                    this.updateMetadataSection();
                });
            });
        }

        // 存储当前笔记的出链名称（用于判断已双链）
        this._currentOutgoingNames = new Set(outgoingLinks.map(l => l.file.basename));

        // 显示累计Tokens
        if (aiTokensEl && this.plugin.aiTotalTokens > 0) {
            aiTokensEl.textContent = `累计消耗 ${this.plugin.aiTotalTokens} Tokens`;
        }

        // 1. 加载相同标签笔记（本地，秒出）
        this.loadSameTagNotes(file, sameTagContainer);

        // 2. 检查缓存，如果有则直接显示
        const cached = this.plugin.aiCache[file.path];
        if (cached) {
            // 不论缓存是否过期都显示上次结果（但标记过期）
            const isExpired = Date.now() - cached.timestamp > 24 * 60 * 60 * 1000;
            this.renderAIRecommendations(aiRecommendContainer, cached.recommendations || [], file);
            this.renderSuggestedTags(aiSuggestTagsContainer, cached.suggestedTags || [], file, aiActions);

            if (aiLastTimeEl) {
                const date = new Date(cached.timestamp);
                const timeStr = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
                aiLastTimeEl.textContent = `上次分析: ${timeStr}${isExpired ? ' (已过期)' : ''}`;
            }
            if (aiTokensEl && cached.tokens) {
                aiTokensEl.textContent = `累计消耗 ${this.plugin.aiTotalTokens} Tokens (本次 ${cached.tokens})`;
            }
            // 已有缓存 → 显示重新分析按钮 + 提示词输入框
            if (aiBtn) {
                aiBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg> 重新 AI 分析';
            }
            if (aiPromptWrap) {
                aiPromptWrap.style.display = 'block';
            }
        }

        // 3. AI 分析按钮
        if (aiBtn) {
            aiBtn.addEventListener('click', async () => {
                if (this._isAiAnalyzing) return;
                if (!this.plugin.settings.deepseekApiKey) {
                    new Notice('请先在设置中配置 DeepSeek API Key', 3000);
                    return;
                }
                if (!file) return;
                this._isAiAnalyzing = true;
                const customPrompt = aiPromptInput ? aiPromptInput.value.trim() : '';
                aiBtn.disabled = true;
                aiBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg> 分析中...';
                aiRecommendContainer.innerHTML = '<div class="laofan-ai-loading">AI 正在分析...</div>';

                const content = this._latestEditorContent || await this.app.vault.read(file);
                const result = await this.plugin.callDeepSeekAPI(file, content, customPrompt);

                if (result) {
                    const tokensUsed = result._tokens?.total || 0;
                    this.plugin.aiTotalTokens = (this.plugin.aiTotalTokens || 0) + tokensUsed;

                    this.plugin.aiCache[file.path] = {
                        timestamp: Date.now(),
                        recommendations: result.recommendations || [],
                        suggestedTags: result.suggestedTags || [],
                        tokens: tokensUsed
                    };
                    this.plugin.saveSettings();

                    this.renderAIRecommendations(aiRecommendContainer, result.recommendations || [], file);
                    this.renderSuggestedTags(aiSuggestTagsContainer, result.suggestedTags || [], file, aiActions);

                    if (aiTokensEl) {
                        aiTokensEl.textContent = `累计消耗 ${this.plugin.aiTotalTokens} Tokens (本次 ${tokensUsed})`;
                    }
                    if (aiLastTimeEl) {
                        const now = new Date();
                        aiLastTimeEl.textContent = `上次分析: ${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
                    }
                } else {
                    aiRecommendContainer.innerHTML = '<div class="laofan-ai-error">分析失败，请检查 API Key 和网络连接</div>';
                }

                this._isAiAnalyzing = false;
                aiBtn.disabled = false;
                aiBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg> 重新 AI 分析';
                if (aiPromptWrap) {
                    aiPromptWrap.style.display = 'block';
                }
            });
        }

        // 4. 一键采纳全部标签
        if (aiAcceptAllBtn) {
            aiAcceptAllBtn.addEventListener('click', () => {
                const tagEls = aiSuggestTagsContainer.querySelectorAll('.laofan-suggest-tag:not(.laofan-tag-adopted)');
                tagEls.forEach(tagEl => {
                    const tag = tagEl.getAttribute('data-tag');
                    const isExisting = tagEl.classList.contains('laofan-tag-existing');
                    if (!isExisting) {
                        this.addTagToCurrentNote(tag, file);
                    }
                    const addBtn = tagEl.querySelector('.laofan-suggest-tag-add');
                    if (addBtn) {
                        addBtn.textContent = '✓';
                        addBtn.disabled = true;
                        tagEl.classList.add('laofan-tag-adopted');
                    }
                });
                new Notice('已采纳全部标签', 2000);
            });
        }
    }

    // 筛选渲染相同标签笔记（根据搜索关键词）
    // 无搜索词 → 显示原相同标签分组；有搜索词 → 全库搜索（标题+内容+标签）
    // 输入以 # 开头 → 标签搜索模式
    renderFilteredSameTagNotes(filterText = '') {
        const container = this.contentEl?.querySelector('#laofan-same-tag-notes');
        if (!container) return;
        
        const lowerFilter = filterText.toLowerCase().trim();
        
        // 无搜索词 → 显示原始相同标签笔记
        if (!lowerFilter) {
            if (this._sameTagGroupedData) {
                this._renderSameTagDefault(container);
            } else {
                container.innerHTML = '<div class="laofan-ai-empty">没有找到相同标签的笔记</div>';
            }
            return;
        }
        
        // 以 # 开头 → 标签搜索模式
        if (lowerFilter.startsWith('#')) {
            const tagQuery = lowerFilter.substring(1).trim();
            this._searchTags(tagQuery, container);
            return;
        }
        
        // 普通搜索 → 全库搜索
        this._searchAllNotes(lowerFilter, container);
    }

    // 标签搜索模式：搜索全库所有标签，显示为可点击的标签项
    _searchTags(query, container) {
        if (!query) {
            container.innerHTML = '<div class="laofan-ai-empty">输入标签关键词，例如 #鞋</div>';
            return;
        }
        
        // 收集全库所有标签
        const tagSet = new Set();
        const allMdFiles = this.app.vault.getMarkdownFiles();
        for (const f of allMdFiles) {
            const tags = this.plugin.getFileTags(f);
            for (const t of tags) {
                const cleanTag = t.startsWith('#') ? t.substring(1) : t;
                tagSet.add(cleanTag);
            }
        }
        
        // 筛选匹配的标签
        const matchedTags = Array.from(tagSet)
            .filter(t => t.toLowerCase().includes(query))
            .sort()
            .slice(0, 30);
        
        if (matchedTags.length === 0) {
            container.innerHTML = '<div class="laofan-ai-empty">没有匹配的标签</div>';
            return;
        }
        
        // 获取当前笔记已有标签
        const currentFile = this.currentFile;
        const existingTags = currentFile ? this.plugin.getFileTags(currentFile) : [];
        
        let html = '<div class="laofan-search-result-header"><span class="laofan-search-result-count">🏷️ 搜索到 ' + matchedTags.length + ' 个标签</span></div><div class="laofan-same-tag-list laofan-tag-search-list">';
        for (const tag of matchedTags) {
            const tagWithHash = '#' + tag;
            const isExisting = existingTags.includes(tagWithHash) || existingTags.includes('#' + tag) || existingTags.includes(tag);
            const btnClass = isExisting ? 'laofan-tag-add-btn laofan-tag-added' : 'laofan-tag-add-btn';
            const btnText = isExisting ? '✓' : '+';
            const btnTitle = isExisting ? '已有标签' : '添加标签';
            
            html += '<div class="laofan-tag-search-item" data-tag="' + tag + '">'
                + '<span class="laofan-tag-search-name">#' + tag + '</span>'
                + '<button class="' + btnClass + '" data-tag="' + tag + '" title="' + btnTitle + '">' + btnText + '</button>'
                + '</div>';
        }
        html += '</div>';
        
        container.innerHTML = html;
        
        // 绑定点击事件：点击标签项添加标签
        container.querySelectorAll('.laofan-tag-search-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.laofan-tag-add-btn')) return;
                // 点击项本身也触发添加
                const tag = item.getAttribute('data-tag');
                if (tag && this.currentFile) {
                    this.addTagToCurrentNote(tag, this.currentFile);
                    const btn = item.querySelector('.laofan-tag-add-btn');
                    if (btn) {
                        btn.textContent = '✓';
                        btn.disabled = true;
                        btn.classList.add('laofan-tag-added');
                    }
                }
            });
        });
        
        // 绑定添加按钮事件
        container.querySelectorAll('.laofan-tag-add-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (btn.disabled) return;
                const tag = btn.getAttribute('data-tag');
                if (tag && this.currentFile) {
                    this.addTagToCurrentNote(tag, this.currentFile);
                    btn.textContent = '✓';
                    btn.disabled = true;
                    btn.classList.add('laofan-tag-added');
                }
            });
        });
    }

    // 渲染原始相同标签笔记（从缓存数据）
    _renderSameTagDefault(container) {
        const existingLinks = this._currentOutgoingNames || new Set();
        let html = '';
        let hasAny = false;
        
        for (const [tag, files] of Object.entries(this._sameTagGroupedData)) {
            hasAny = true;
            const displayTag = tag.startsWith('#') ? tag.substring(1) : tag;
            html += `<div class="laofan-same-tag-group">
                <div class="laofan-same-tag-label">${displayTag} <span class="laofan-same-tag-count">${files.length}</span></div>
                <div class="laofan-same-tag-list">`;
            for (const f of files.slice(0, 10)) {
                const alreadyLinked = existingLinks.has(f.basename) || this._insertedLinks.has(f.basename);
                const btnClass = alreadyLinked ? 'laofan-insert-link-btn laofan-inserted' : 'laofan-insert-link-btn';
                const btnText = alreadyLinked ? '✓' : '+';
                const btnTitle = alreadyLinked ? '已有双链' : '插入双链';
                html += `<div class="laofan-same-tag-item" data-path="${f.path}">
                    <span class="laofan-same-tag-name">${f.basename}</span>
                    <button class="${btnClass}" data-name="${f.basename}" title="${btnTitle}">${btnText}</button>
                </div>`;
            }
            if (files.length > 10) {
                html += `<div class="laofan-same-tag-more">还有 ${files.length - 10} 篇...</div>`;
            }
            html += `</div></div>`;
        }
        
        if (!hasAny) {
            container.innerHTML = '<div class="laofan-ai-empty">没有找到相同标签的笔记</div>';
            return;
        }
        container.innerHTML = html;
        this._bindSameTagEvents(container);
    }

    // 全库搜索笔记（标题+内容+标签），供「相同标签笔记」搜索框使用
    _searchAllNotes(query, container) {
        const existingLinks = this._currentOutgoingNames || new Set();
        const currentPath = this.currentFile?.path;
        
        // 优先从 NotesListView 获取已缓存的全量数据（含内容）
        const notesListLeaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
        const allFilesData = notesListLeaves?.[0]?.view?.allFilesData;
        
        let results = [];
        if (allFilesData && allFilesData.length > 0) {
            results = allFilesData.filter(item => {
                if (item.file.path === currentPath) return false;
                const nameMatch = item.basename.toLowerCase().includes(query);
                const contentMatch = item.content && item.content.toLowerCase().includes(query);
                const tagMatch = item.tags && item.tags.some(t => t.toLowerCase().includes(query));
                return nameMatch || contentMatch || tagMatch;
            }).slice(0, 50);
        } else {
            // 降级：搜索文件名+标签（从 metadataCache）
            results = this.app.vault.getMarkdownFiles()
                .filter(f => {
                    if (f.path === currentPath) return false;
                    const nameMatch = f.basename.toLowerCase().includes(query);
                    const tags = this.plugin.getFileTags(f);
                    const tagMatch = tags.some(t => t.toLowerCase().includes(query));
                    return nameMatch || tagMatch;
                })
                .slice(0, 50)
                .map(f => ({
                    file: f,
                    basename: f.basename,
                    tags: this.plugin.getFileTags(f)
                }));
        }
        
        if (results.length === 0) {
            container.innerHTML = '<div class="laofan-ai-empty">没有匹配「' + this._escapeHtml(query) + '」的笔记</div>';
            return;
        }
        
        let html = '<div class="laofan-search-result-header"><span class="laofan-search-result-count">🔍 搜索到 ' + results.length + ' 篇笔记</span></div><div class="laofan-same-tag-list">';
        for (const item of results) {
            const name = item.basename;
            const path = item.file?.path || '';
            const alreadyLinked = existingLinks.has(name) || this._insertedLinks.has(name);
            const btnClass = alreadyLinked ? 'laofan-insert-link-btn laofan-inserted' : 'laofan-insert-link-btn';
            const btnText = alreadyLinked ? '✓' : '+';
            const btnTitle = alreadyLinked ? '已有双链' : '插入双链';
            
            html += '<div class="laofan-same-tag-item" data-path="' + path + '">'
                + '<span class="laofan-same-tag-name">' + name + '</span>'
                + '<button class="' + btnClass + '" data-name="' + name + '" title="' + btnTitle + '">' + btnText + '</button>'
                + '</div>';
        }
        html += '</div>';
        
        container.innerHTML = html;
        this._bindSameTagEvents(container);
    }

    // 绑定相同标签区域的点击事件（跳转 + 插入双链）
    _bindSameTagEvents(container) {
        container.querySelectorAll('.laofan-same-tag-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.laofan-insert-link-btn')) return;
                const path = item.getAttribute('data-path');
                if (path) {
                    this.app.workspace.openLinkText('', path);
                }
            });
        });
        this.bindInsertLinkButtons(container);
    }

    _escapeHtml(str) {
        const d = document.createElement('div');
        d.textContent = str;
        return d.innerHTML;
    }

    // 加载相同标签笔记
    loadSameTagNotes(file, container) {
        if (!container) return;
        const sameTagNotes = this.plugin.getSameTagNotes(file);
        if (sameTagNotes.length === 0) {
            this._sameTagGroupedData = null;
            container.innerHTML = '<div class="laofan-ai-empty">没有找到相同标签的笔记</div>';
        } else {
            // 按标签分组
            const grouped = {};
            for (const item of sameTagNotes) {
                for (const tag of item.sharedTags) {
                    if (!grouped[tag]) grouped[tag] = [];
                    grouped[tag].push(item.file);
                }
            }
            this._sameTagGroupedData = grouped;
            // 初始渲染（无筛选）
            this.renderFilteredSameTagNotes('');
        }

        // 绑定搜索输入事件（只需绑定一次）
        const searchInput = this.contentEl?.querySelector('.laofan-same-tag-search');
        if (searchInput && !searchInput._laofanSearchBound) {
            searchInput._laofanSearchBound = true;
            searchInput.addEventListener('input', (e) => {
                this.renderFilteredSameTagNotes(e.target.value);
            });
        }
    }

    // 统一绑定插入双链按钮（跟踪已插入状态）
    bindInsertLinkButtons(container) {
        const existingLinks = this._currentOutgoingNames || new Set();
        container.querySelectorAll('.laofan-insert-link-btn').forEach(btn => {
            const name = btn.getAttribute('data-name');
            // 已有双链或已插入的，标记为✓并跳过
            if (this._insertedLinks.has(name) || existingLinks.has(name)) {
                btn.textContent = '✓';
                btn.disabled = true;
                btn.classList.add('laofan-inserted');
                return;
            }
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const btnName = btn.getAttribute('data-name');
                this.insertLinkToCurrentNote(btnName);
                btn.textContent = '✓';
                btn.disabled = true;
                btn.classList.add('laofan-inserted');
                this._insertedLinks.add(btnName);
            });
        });
    }

    // 渲染 AI 推荐结果
    renderAIRecommendations(container, recommendations, file) {
        if (!container) return;
        if (!recommendations || recommendations.length === 0) {
            container.innerHTML = '<div class="laofan-ai-empty">暂无推荐</div>';
            return;
        }
        const allMdFiles = this.app.vault.getMarkdownFiles();
        const existingLinks = this._currentOutgoingNames || new Set();
        let html = '';
        for (const rec of recommendations) {
            const matched = allMdFiles.find(f => f.basename === rec.name);
            const path = matched ? matched.path : '';
            const alreadyLinked = existingLinks.has(rec.name) || this._insertedLinks.has(rec.name);
            const btnClass = alreadyLinked ? 'laofan-insert-link-btn laofan-inserted' : 'laofan-insert-link-btn';
            const btnText = alreadyLinked ? '✓' : '+';
            const btnTitle = alreadyLinked ? '已有双链' : '插入双链';
            html += `<div class="laofan-ai-rec-item" data-name="${rec.name}" data-path="${path}">
                <div class="laofan-ai-rec-header">
                    <span class="laofan-ai-rec-name">${rec.name}</span>
                    <button class="${btnClass}" data-name="${rec.name}" title="${btnTitle}">${btnText}</button>
                </div>
                <div class="laofan-ai-rec-reason">${rec.reason}</div>
            </div>`;
        }
        container.innerHTML = html;

        // 绑定点击事件：打开笔记
        container.querySelectorAll('.laofan-ai-rec-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.laofan-insert-link-btn')) return;
                const path = item.getAttribute('data-path');
                const name = item.getAttribute('data-name');
                if (path) {
                    this.app.workspace.openLinkText('', path);
                } else {
                    // 没找到文件，尝试用名字打开
                    this.app.workspace.openLinkText('', name);
                }
            });
        });
        this.bindInsertLinkButtons(container);
    }

    // 渲染 AI 建议标签
    renderSuggestedTags(container, suggestedTags, file, actionsContainer) {
        if (!container) return;
        if (!suggestedTags || suggestedTags.length === 0) {
            container.innerHTML = '';
            if (actionsContainer) actionsContainer.style.display = 'none';
            return;
        }
        // 获取当前笔记已有的标签
        const existingTags = this.plugin.getFileTags(file).map(t => t.startsWith('#') ? t.substring(1) : t);
        const globalAdopted = this.plugin.adoptedTags || {};
        
        let html = '<div class="laofan-suggest-tags-title">🏷️ AI 建议标签</div><div class="laofan-suggest-tags-list">';
        for (const tag of suggestedTags) {
            const isExisting = existingTags.includes(tag);
            const isGloballyAdopted = globalAdopted[tag];
            const count = this.getTagCount(tag);
            if (isExisting) {
                html += `<span class="laofan-suggest-tag laofan-tag-existing" data-tag="${tag}">${tag} <span class="laofan-suggest-tag-count">${count}</span> <span class="laofan-suggest-tag-add" title="笔记中已有">✓</span></span>`;
            } else if (isGloballyAdopted) {
                // 全局已采纳但当前笔记没有，显示已采纳状态，点击可添加到当前笔记
                html += `<span class="laofan-suggest-tag laofan-tag-adopted" data-tag="${tag}">${tag} <span class="laofan-suggest-tag-count">${count}</span> <span class="laofan-suggest-tag-add" title="已采纳，点击添加到当前笔记">✓</span></span>`;
            } else {
                html += `<span class="laofan-suggest-tag" data-tag="${tag}">${tag} <span class="laofan-suggest-tag-count">${count}</span> <span class="laofan-suggest-tag-add" title="采纳标签">+</span></span>`;
            }
        }
        html += '</div>';
        container.innerHTML = html;

        // 显示一键采纳按钮（只有新标签时才显示）
        if (actionsContainer) {
            const hasNewTags = suggestedTags.some(t => !existingTags.includes(t) && !globalAdopted[t]);
            actionsContainer.style.display = hasNewTags ? 'flex' : 'none';
        }

        // 绑定点击事件：采纳标签
        container.querySelectorAll('.laofan-suggest-tag-add').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const tagEl = btn.parentElement;
                const tag = tagEl.getAttribute('data-tag');
                const isAlreadyInNote = tagEl.classList.contains('laofan-tag-existing');
                if (!isAlreadyInNote) {
                    this.addTagToCurrentNote(tag, file);
                }
                btn.textContent = '✓';
                btn.disabled = true;
                tagEl.classList.add('laofan-tag-adopted');
                tagEl.classList.remove('laofan-suggest-tag');
            });
        });
    }

    // 获取标签在所有笔记中的数量
    getTagCount(tagName) {
        const tagWithHash = tagName.startsWith('#') ? tagName : '#' + tagName;
        let count = 0;
        const allMdFiles = this.app.vault.getMarkdownFiles();
        for (const md of allMdFiles) {
            const mc = this.app.metadataCache.getFileCache(md);
            if (!mc) continue;
            const fileTags = new Set();
            (mc.tags || []).forEach(t => fileTags.add(t.tag));
            const fm = mc.frontmatter;
            if (fm && fm.tags) {
                const fmTags = Array.isArray(fm.tags) ? fm.tags : [fm.tags];
                fmTags.forEach(t => {
                    const tag = typeof t === 'string' ? (t.startsWith('#') ? t : '#' + t) : '';
                    if (tag) fileTags.add(tag);
                });
            }
            if (fileTags.has(tagWithHash)) count++;
        }
        return count;
    }

    // 插入双链到当前笔记
    async insertLinkToCurrentNote(noteName) {
        try {
            let activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
            if (!activeView && this.currentFile) {
                const leaves = this.app.workspace.getLeavesOfType('markdown');
                for (const leaf of leaves) {
                    if (leaf.view instanceof MarkdownView && leaf.view.file === this.currentFile) {
                        activeView = leaf.view;
                        break;
                    }
                }
            }
            if (!activeView && this.currentFile) {
                const content = await this.app.vault.read(this.currentFile);
                const linkText = `[[${noteName}]]`;
                await this.app.vault.modify(this.currentFile, content + '\n' + linkText);
                new Notice('已插入: ' + linkText, 2000);
            } else if (activeView) {
                const editor = activeView.editor;
                const cursor = editor.getCursor();
                const linkText = `[[${noteName}]]`;
                editor.replaceRange(linkText, cursor);
                new Notice('已插入: ' + linkText, 2000);
            }
        } catch (e) {
            console.error('插入双链失败:', e);
            new Notice('插入失败', 2000);
        }
    }

    // 添加标签到当前笔记
    async addTagToCurrentNote(tag, file) {
        const tagWithHash = tag.startsWith('#') ? tag : '#' + tag;
        // 记录到全局已采纳标签
        this.plugin.adoptedTags[tag] = true;
        this.plugin.saveSettings();
        
        // 检查笔记是否已有该标签
        const existingTags = this.plugin.getFileTags(file);
        if (existingTags.some(t => t === tagWithHash || t === '#' + tag || t === tag)) {
            new Notice('标签已存在: ' + tagWithHash, 2000);
            return;
        }
        
        const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (activeView && activeView.file === file) {
            // 在编辑器末尾追加标签
            const editor = activeView.editor;
            const lastLine = editor.lastLine();
            const lastCh = editor.getLine(lastLine).length;
            editor.replaceRange('\n' + tagWithHash, { line: lastLine, ch: lastCh });
        } else {
            // 文件不在编辑器中，直接修改vault
            const content = await this.app.vault.read(file);
            await this.app.vault.modify(file, content + '\n' + tagWithHash);
        }
        new Notice('已添加标签: ' + tagWithHash, 2000);
    }

    // 点击标签后，在笔记列表中筛选该标签
    filterNotesListByTag(tag) {
        const applyFilter = (listView) => {
            if (listView && listView.setFilterTag) {
                listView.setFilterTag(tag);
            }
        };

        // 找到笔记列表视图
        const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
        if (leaves.length > 0) {
            applyFilter(leaves[0].view);
            // 移动端：切换到笔记列表所在的leaf
            this.app.workspace.revealLeaf(leaves[0]);
        } else {
            // 如果笔记列表没打开，先打开再筛选
            this.plugin.activateView().then(() => {
                const newLeaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                if (newLeaves.length > 0) {
                    setTimeout(() => {
                        applyFilter(newLeaves[0].view);
                        this.app.workspace.revealLeaf(newLeaves[0]);
                    }, 200);
                }
            });
        }
    }

    /** 更新元数据快照区域的显示 */
    updateMetadataSection() {
        const metaResult = this.plugin._metadataResult;
        // 只在 DOM 元素存在时更新
        const filesEl = this.contentEl?.querySelector('.laofan-meta-files');
        if (!filesEl) return;

        if (metaResult) {
            const vs = metaResult.vaultStats;
            filesEl.textContent = String(vs.totalFiles);
            this.contentEl.querySelector('.laofan-meta-opens').textContent = String(vs.totalOpens);
            this.contentEl.querySelector('.laofan-meta-plugins').textContent = String(vs.pluginCount);

            // TOP 3
            const top3 = metaResult.topFiles?.slice(0, 3) || [];
            const top3List = this.contentEl.querySelector('.laofan-meta-top3-list');
            if (top3List) {
                if (top3.length > 0) {
                    top3List.innerHTML = top3.map((f, i) =>
                        `<div style="font-size:12px;padding:1px 0;color:#1e293b;display:flex;justify-content:space-between;gap:8px;">
                            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${i + 1}. ${f.name}</span>
                            <span style="color:#64748b;flex-shrink:0;">${f.totalOpens}次</span>
                        </div>`
                    ).join('');
                } else {
                    top3List.textContent = '暂无数据';
                }
            }

            // 最后更新时间
            const updatedEl = this.contentEl.querySelector('.laofan-meta-updated');
            if (updatedEl && metaResult.generated) {
                const d = new Date(metaResult.generated);
                updatedEl.textContent = `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
            }

            // 快照文件路径（可点击打开）
            const pathEl = this.contentEl.querySelector('.laofan-meta-path');
            if (pathEl) {
                const path = this.plugin.settings.metadataSnapshotPath || DEFAULT_METADATA_SNAPSHOT_PATH;
                pathEl.textContent = path.split('/').pop() + '.md';
                pathEl.style.color = 'var(--text-accent)';
                pathEl.style.cursor = 'pointer';
                pathEl.title = '点击打开快照文件';
                pathEl.onclick = () => this.plugin.openSnapshotFile();
            }
        } else {
            // 无数据，显示占位
            filesEl.textContent = '-';
            this.contentEl.querySelector('.laofan-meta-opens').textContent = '-';
            this.contentEl.querySelector('.laofan-meta-plugins').textContent = '-';
            const top3List = this.contentEl.querySelector('.laofan-meta-top3-list');
            if (top3List) top3List.textContent = '点击上方按钮生成';
            const updatedEl = this.contentEl.querySelector('.laofan-meta-updated');
            if (updatedEl) updatedEl.textContent = '-';
            const pathEl = this.contentEl.querySelector('.laofan-meta-path');
            if (pathEl) { pathEl.textContent = '-'; pathEl.onclick = null; }
        }
    }
}

// ============ 元数据收集模块（MetadataCollector）============
// 功能：收集 vault 元数据 → 写入 metadata-vault.json + 自动化元数据快照.md
// 数据源：laofan 自身 viewCounts（不依赖 view-count 插件）
class MetadataCollector {
    constructor(plugin) {
        this.plugin = plugin;
        this.app = plugin.app;
    }

    /** 主入口：全量收集并写入快照文件 */
    async run(forceRefresh = false) {
        if (!forceRefresh) {
            const shouldSkip = await this.checkShouldSkip();
            if (shouldSkip) return null;
        }
        try {
            const [pluginList, openFiles] = await Promise.all([
                this.loadPluginList(),
                this.loadWorkspace(),
            ]);
            const allFiles = this.app.vault.getAllLoadedFiles();
            const markdownFiles = allFiles.filter(f => f instanceof TFile && f.extension === 'md');
            const fileMetas = [];
            for (const file of markdownFiles) {
                const meta = await this.collectFileMeta(file);
                if (meta) fileMetas.push(meta);
            }
            const vaultStats = {
                totalFiles: markdownFiles.length,
                totalOpens: fileMetas.reduce((s, f) => s + f.totalOpens, 0),
                totalActiveDays: fileMetas.reduce((s, f) => s + f.uniqueDays, 0),
                pluginCount: pluginList.length,
                lastUpdated: Date.now(),
            };
            const folderStats = this.aggregateByFolder(fileMetas);
            const topFiles = fileMetas.sort((a, b) => b.totalOpens - a.totalOpens).slice(0, 20);
            // 采集 5 个扩展维度
            const snapExt = {};
            if (this.plugin.settings.enableTagPanorama) snapExt.tagPanorama = this.collectTagPanorama(fileMetas);
            if (this.plugin.settings.enableTrendComparison) snapExt.trends = await this.collectTrends(folderStats, fileMetas);
            if (this.plugin.settings.enableKnowledgeNetwork) snapExt.knowledgeNetwork = this.collectKnowledgeNetwork(fileMetas);
            if (this.plugin.settings.enableInboxDetection) snapExt.inboxes = this.detectInboxes(fileMetas);
            if (this.plugin.settings.enablePluginActivity) snapExt.pluginActivity = this.collectPluginActivity();
            snapExt.tasks = await this.collectTasksAsync();
            if (this.plugin.settings.enableTimeHeatmap) snapExt.timeHeatmap = this.collectTimeHeatmap(fileMetas);
            if (this.plugin.settings.enableSleepingNotes) snapExt.sleepingNotes = this.collectSleepingNotes(fileMetas);
            if (this.plugin.settings.enableViewHeatmap) snapExt.viewHeatmap = this.collectViewHeatmap(fileMetas);
            await Promise.all([
                this.writeJsonSnapshot(vaultStats, fileMetas, folderStats, pluginList, snapExt),
                this.writeMarkdownSnapshot(vaultStats, fileMetas, folderStats, pluginList, openFiles, snapExt),
                this.generateDashboard(vaultStats, fileMetas, folderStats, pluginList, snapExt),
            ]);
            // 缓存到插件实例，供 NoteInfoView 显示
            this.plugin._metadataResult = { vaultStats, folderStats, topFiles, generated: new Date().toISOString() };
            return { vaultStats, folderStats, topFiles };
        } catch (e) {
            console.error('[MetadataCollector] Run failed:', e);
            throw e;
        }
    }

    /** 强制刷新 */
    async refresh() {
        return this.run(true);
    }

    /** 读取 community-plugins.json */
    async loadPluginList() {
        try {
            const path = '.obsidian/community-plugins.json';
            if (await this.app.vault.adapter.exists(path)) {
                return JSON.parse(await this.app.vault.adapter.read(path));
            }
        } catch (e) { console.warn('[MetadataCollector] community-plugins.json not found'); }
        return [];
    }

    /** 读取 workspace.json，提取打开文件 */
    async loadWorkspace() {
        const results = [];
        try {
            const path = '.obsidian/workspace.json';
            if (await this.app.vault.adapter.exists(path)) {
                const data = JSON.parse(await this.app.vault.adapter.read(path));
                this.extractOpenFilesRecursive(data, results);
            }
        } catch (e) { console.warn('[MetadataCollector] workspace.json not found'); }
        return results;
    }

    extractOpenFilesRecursive(obj, results) {
        if (!obj || typeof obj !== 'object') return;
        for (const val of Object.values(obj)) {
            if (Array.isArray(val)) {
                for (const item of val) this.extractOpenFilesRecursive(item, results);
            } else if (typeof val === 'object') {
                if (val.type === 'markdown' && val.state && val.state.state && val.state.state.file) {
                    results.push(val.state.state.file);
                } else {
                    this.extractOpenFilesRecursive(val, results);
                }
            }
        }
    }

    /** 收集单文件元数据（使用 laofan 自身 viewCounts） */
    async collectFileMeta(file) {
        try {
            const cache = this.app.metadataCache.getFileCache(file);
            const tags = cache?.tags?.map(t => t.tag.replace(/^#/, '')) || [];
            const fm = cache?.frontmatter || {};
            const totalOpens = this.plugin.viewCounts?.[file.path] || 0;
            const outlinks = (cache?.links?.length || 0) + (cache?.embeds?.length || 0);
            return {
                path: file.path, name: file.basename,
                folder: this.getFolder(file.path),
                totalOpens, uniqueDays: 0, lastOpen: null,
                sizeBytes: file.stat.size,
                created: file.stat.ctime, modified: file.stat.mtime,
                tags, outlinks, inlinks: 0,
                hasProficiency: 'proficiency' in fm,
            };
        } catch (e) {
            console.warn('[MetadataCollector] Failed for file:', file.path, e);
            return null;
        }
    }

    getFolder(path) {
        const parts = path.split('/');
        return parts.length > 1 ? parts[parts.length - 2] : '[root]';
    }

    aggregateByFolder(files) {
        const map = new Map();
        for (const f of files) {
            if (!map.has(f.folder)) map.set(f.folder, { folder: f.folder, fileCount: 0, totalOpens: 0, activeDays: 0 });
            const s = map.get(f.folder);
            s.fileCount++; s.totalOpens += f.totalOpens; s.activeDays = Math.max(s.activeDays, f.uniqueDays);
        }
        return Array.from(map.values()).sort((a, b) => b.totalOpens - a.totalOpens);
    }

    async checkShouldSkip() {
        // 每次打开更新 + 最小间隔检查
        if (this.plugin.settings.metadataSnapshotUpdateOnOpen) {
            const minInterval = this.plugin.settings.metadataSnapshotMinIntervalHours || 0;
            if (minInterval > 0) {
                try {
                    const path = '.obsidian/metadata-vault.json';
                    if (await this.app.vault.adapter.exists(path)) {
                        const data = JSON.parse(await this.app.vault.adapter.read(path));
                        if (data.generated) {
                            const hoursSinceUpdate = (Date.now() - new Date(data.generated).getTime()) / 3600000;
                            if (hoursSinceUpdate < minInterval) return true;
                        }
                    }
                } catch { /* ignore */ }
            }
            return false;
        }
        // 30天间隔模式
        try {
            const path = '.obsidian/metadata-vault.json';
            if (!(await this.app.vault.adapter.exists(path))) return false;
            const data = JSON.parse(await this.app.vault.adapter.read(path));
            if (!data.generated) return false;
            return (Date.now() - new Date(data.generated).getTime()) / 86400000 < 30;
        } catch { return false; }
    }

    /** 写入 metadata-vault.json */
    async writeJsonSnapshot(vaultStats, files, folders, plugins, snapExt = {}) {
        const data = {
            version: '1.0',
            generated: new Date().toISOString(),
            vault: vaultStats,
            folders,
            files: files.sort((a, b) => b.totalOpens - a.totalOpens),
            plugins,
            extensions: {
                tagPanorama: snapExt.tagPanorama || null,
                trends: snapExt.trends ? {
                    previousBaseline: snapExt.trends._nextBaseline || null,
                } : null,
                knowledgeNetwork: snapExt.knowledgeNetwork || null,
                inboxes: snapExt.inboxes || null,
                pluginActivity: snapExt.pluginActivity || null,
            },
        };
        await this.upsertFile('.obsidian/metadata-vault.json', JSON.stringify(data, null, 2));
    }

    /** 写入 自动化元数据快照.md */
    async writeMarkdownSnapshot(vaultStats, files, folders, plugins, openFiles, snapExt = {}) {
        const topFiles = [...files].sort((a, b) => b.totalOpens - a.totalOpens);
        const genTime = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' });
        const sevenDaysAgo = Math.floor((Date.now() - 7 * 86400000) / 1000);

        const updateCycleText = this.plugin.settings.metadataSnapshotUpdateOnOpen
            ? '每次打开自动更新' + (this.plugin.settings.metadataSnapshotMinIntervalHours > 0 ? `（最小间隔 ${this.plugin.settings.metadataSnapshotMinIntervalHours} 小时）` : '')
            : '每30天自动更新一次';

        const folderTable = folders.slice(0, 15).map(f => `| ${f.folder} | ${f.fileCount} | ${f.totalOpens} | ${f.activeDays} |`).join('\n');
        const topFilesTable = topFiles.slice(0, 20).map(f => {
            const tags = f.tags.length > 0 ? f.tags.slice(0, 3).join(', ') : '-';
            return `| [[${f.name}]] | ${f.folder} | ${f.totalOpens} | ${f.uniqueDays} | ${f.lastOpen || '-'} | ${tags} |`;
        }).join('\n');
        const pluginList = plugins.map(p => `- \`${p}\``).join('\n');
        const openFilesList = openFiles.length > 0 ? openFiles.map(f => `- \`${f}\``).join('\n') : '-（无当前打开文件）';

        // --- 5 个扩展维度输出 ---
        function check(s) { return snapExt[s]; }

        // 🏷️ 标签全景
        let tagPanoramaSection = '';
        if (check('tagPanorama')) {
            const tp = snapExt.tagPanorama;
            const topTags = (tp.tags || []).slice(0, 30).map(t => `| ${t.tag} | ${t.count} | ${t.lastUsed || '-'} |`).join('\n');
            const untaggedList = (tp.untaggedFiles || []).slice(0, 30).map(f => `| ${f.name} | ${f.folder} | ${f.suggestedTag || '-'} |`).join('\n');
            tagPanoramaSection = `\n## 🏷️ 标签全景\n\n### 标签热力图（按使用次数）\n| 标签 | 使用次数 | 最近使用 |\n|------|---------|---------|\n${topTags || '（暂无标签数据）'}\n\n### 无标签文件\n共 ${tp.untaggedCount || 0} 个文件没有标签（占总数的 ${tp.untaggedPct || 0}%）\n| 文件 | 所在文件夹 | 建议标签 |\n|------|----------|---------|\n${untaggedList || '（无不标签文件）'}\n`;
        }

        // 📈 趋势变化
        let trendsSection = '';
        if (check('trends')) {
            const tr = snapExt.trends;
            if (tr.firstRun) {
                trendsSection = `\n## 📈 趋势变化\n\n**首次生成，无对比数据。** 下次快照将显示变化趋势。\n\n### 创作节奏\n| 周期 | 新增笔记数 | 日均 |\n|------|----------|------|\n${tr.periods.map(p => `| ${p.label} | ${p.count} | ${(p.count / p.days).toFixed(1)} |`).join('\n')}\n`;
            } else {
                const prevDate = tr.prevGenerated ? new Date(tr.prevGenerated).toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' }) : '未知';
                const folderGrowthTable = (tr.folderGrowth || []).map(f => `| ${f.folder} | ${f.previous} | ${f.current} | ${f.change > 0 ? `↑ +${f.change}` : `↓ ${f.change}`} |`).join('\n');
                const tagGrowthTable = (tr.tagGrowth || []).map(t => `| ${t.tag} | ${t.previous} | ${t.current} | ${t.change > 0 ? `↑ +${t.change}` : `↓ ${t.change}`} |`).join('\n');
                const staleFoldersTable = (tr.staleFolders || []).map(f => `| ${f.folder} | ${f.lastActive || '-'} | ${f.daysStale || '-'} |`).join('\n');
                trendsSection = `\n## 📈 趋势变化（对比上次快照：${prevDate}）\n\n### 增长最快的文件夹\n| 文件夹 | 上次 | 本次 | 变化 |\n|--------|------|------|------|\n${folderGrowthTable || '（无变化）'}\n\n### 新增最多的标签\n| 标签 | 上次 | 本次 | 变化 |\n|------|------|------|------|\n${tagGrowthTable || '（无变化）'}\n\n### 停滞的文件夹（30天无新增）\n| 文件夹 | 最后活跃 | 停滞天数 |\n|--------|---------|---------|\n${staleFoldersTable || '（无不活跃文件夹）'}\n\n### 创作节奏\n| 周期 | 新增笔记数 | 日均 |\n|------|----------|------|\n${tr.periods.map(p => `| ${p.label} | ${p.count} | ${(p.count / p.days).toFixed(1)} |`).join('\n')}\n`;
            }
        }

        // 🔗 知识网络
        let networkSection = '';
        if (check('knowledgeNetwork')) {
            const kn = snapExt.knowledgeNetwork;
            const hubsTable = (kn.hubs || []).map(h => `| [[${h.name}]] | ${h.inlinks} | ${h.outlinks} | ${h.folder || '-'} |`).join('\n');
            const orphansTable = (kn.orphans || []).slice(0, 20).map(o => `| ${o.name} | ${o.size} | ${o.folder || '-'} |`).join('\n');
            const deadLinksTable = (kn.deadLinks || []).slice(0, 20).map(d => `| ${d.source} | ${d.target} |`).join('\n');
            const bridgesTable = (kn.bridges || []).slice(0, 10).map(b => `| [[${b.name}]] | ${b.links} | ${b.crossDomains} |`).join('\n');
            networkSection = `\n## 🔗 知识网络\n\n### 枢纽笔记（被引用 Top 20）\n| 笔记 | 被引用次数 | 出链数 | 所在文件夹 |\n|------|----------|-------|----------|\n${hubsTable || '（暂无数据）'}\n\n### 孤立笔记（无人引用的较大文件）\n| 笔记 | 大小 | 所在文件夹 |\n|------|------|----------|\n${orphansTable || '（无孤立笔记）'}\n\n### 死链接\n| 来源文件 | 失效链接 |\n|---------|---------|\n${deadLinksTable || '（无死链接）'}\n\n### 跨领域桥接\n| 笔记 | 链接数 | 跨越领域数 |\n|------|-------|----------|\n${bridgesTable || '（暂无数据）'}\n`;
        }

        // 📥 疑似收件箱
        let inboxSection = '';
        if (check('inboxes')) {
            const ib = snapExt.inboxes;
            const candidatesTable = (ib.candidates || []).map(c => `| ${c.folder} | ${c.totalFiles} | ${c.weekNew} | ${c.oldestFile || '-'} |`).join('\n');
            const ageDistTable = (ib.ageDistribution || []).map(a => `| ${a.range} | ${a.count} | ${a.pct}% |`).join('\n');
            inboxSection = `\n## 📥 疑似收件箱\n\n### 自动检测的收件箱候选\n| 文件夹 | 总文件 | 本周新增 | 最旧文件 |\n|--------|-------|---------|---------|\n${candidatesTable || '（未检测到收件箱）'}\n\n### 积压年龄分布\n| 时间段 | 数量 | 占比 |\n|--------|------|------|\n${ageDistTable || '（暂无数据）'}\n`;
        }

        // 🔌 插件活跃度
        let pluginActivitySection = '';
        if (check('pluginActivity')) {
            const pa = snapExt.pluginActivity;
            const activityTable = (pa.plugins || []).map(p => `| ${p.name} | ${p.enabled ? '✅' : '❌'} | ${p.signal || '-'} | ${p.activity || '-'} |`).join('\n');
            const deprecatedTable = (pa.maybeUnused || []).map(p => `| ${p.name} | ${p.reason || '未知'} |`).join('\n');
            pluginActivitySection = `\n## 🔌 插件活跃度\n\n| 插件 | 已启用 | 活跃信号 | 活跃度 |\n|------|--------|---------|--------|\n${activityTable || '（暂无数据）'}\n\n### 可能不再需要的插件\n| 插件 | 原因 |\n|------|------|\n${deprecatedTable || '（所有常用插件都在使用中）'}\n`;
        }

        // 🕐 活跃时段热力图
        let timeHeatmapSection = '';
        if (check('timeHeatmap')) {
            const th = snapExt.timeHeatmap;
            const total = th.reduce((s, t) => s + t.count, 0) || 1;
            const heatRows = th.map(t => `| ${t.slot} | ${t.count} | ${(t.count / total * 100).toFixed(1)}% |`).join('\n');
            // 找出高峰时段
            const peak = th.reduce((a, b) => a.count > b.count ? a : b, th[0]).slot;
            // 一周活跃度
            const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
            const dayCounts = [0, 0, 0, 0, 0, 0, 0];
            const now = Date.now();
            for (const f of files) {
                const daysAgo = Math.floor((now - f.modified) / 86400000);
                if (daysAgo < 7) {
                    const dayOfWeek = new Date(f.modified).getDay();
                    dayCounts[dayOfWeek]++;
                }
            }
            const dayRows = weekDays.map((d, i) => {
                // 显示最近对应星期几的日期
                const dObj = new Date();
                dObj.setDate(dObj.getDate() - (dObj.getDay() - i + 7) % 7);
                const dateStr = `${dObj.getMonth() + 1}-${String(dObj.getDate()).padStart(2, '0')}`;
                return `| ${dateStr} ${d} | ${dayCounts[i]} |`;
            }).join('\n');
            timeHeatmapSection = `\n## 🕐 活跃时段分布\n\n| 时段 | 最近修改文件数 | 占比 |\n|------|-------------|------|\n${heatRows}\n\n> 📊 活跃高峰在 ${peak}\n\n### 一周活跃度\n| 日期 | 修改文件数 |\n|------|----------|\n${dayRows}\n`;
        }

        // 🏚️ 沉睡笔记
        let sleepingSection = '';
        if (check('sleepingNotes')) {
            const sn = snapExt.sleepingNotes;
            const totalSleeping = sn.length;
            const sleepRows = sn.slice(0, 20).map(f => `| [[${f.name}]] | ${f.folder} | ${f.daysIdle}天 | ${f.size > 1024 ? (f.size / 1024).toFixed(1) + 'KB' : f.size + 'B'} |`).join('\n');
            sleepingSection = `\n## 🏚️ 沉睡笔记（>30天未动 + 无标签）\n\n共 ${totalSleeping} 篇。建议：归档 / 打标签 / 删除。\n\n| 笔记 | 所在文件夹 | 闲置天数 | 大小 |\n|------|----------|---------|------|\n${sleepRows || '（无沉睡笔记）'}\n`;
        }

        // 📈 查看热度变化
        let viewHeatmapSection = '';
        if (check('viewHeatmap')) {
            const vh = snapExt.viewHeatmap;
            const vhRows = vh.map(f => `| [[${f.name}]] | ${f.thisWeek} | ${f.lastWeek} | ${f.change > 0 ? '+' + f.change : f.change} | ${f.trend} |`).join('\n');
            viewHeatmapSection = `\n## 📈 查看热度变化（本周 vs 上周）\n\n| 笔记 | 本周 | 上周 | 变化 | 趋势 |\n|------|------|------|------|------|\n${vhRows || '（暂无热度数据）'}\n`;
        }

        const md = `---
type: metadata-snapshot
generated: ${new Date().toISOString()}
previous_snapshot: ${snapExt.trends?.prevGenerated || 'null'}
total_files: ${vaultStats.totalFiles}
update_cycle: ${updateCycleText}
---

# Obsidian 知识元数据快照

> [!Agent元数据快照-来自laofan插件]
> 
> **自动生成**于 ${genTime}
> 数据来源：Laofan 插件查看次数统计 + Obsidian API
> 机器可读版：[.obsidian/metadata-vault.json](.obsidian/metadata-vault.json)
> **如何更新**：在 Obsidian 命令面板运行"刷新元数据快照"
> **更新频率**：${updateCycleText}

## 知识库总览

| 指标 | 数值 |
|------|------|
| 笔记总数 | ${vaultStats.totalFiles} |
| 总打开次数 | ${vaultStats.totalOpens} |
| 社区插件数 | ${vaultStats.pluginCount} |
| 记录文件夹数 | ${folders.length} |

## 当前打开的文件

${openFilesList}

## 文件夹活跃排名

| 文件夹 | 笔记数 | 总打开 |
|--------|--------|--------|
${folderTable}

## 高频笔记 Top 20（按打开次数）

| 笔记 | 文件夹 | 打开 | 标签 |
|------|--------|------|------|
${topFilesTable}

## 最近修改（7天内）

\`\`\`dataview
TABLE file.mtime AS "修改时间", tags
FROM ""
WHERE file.mtime >= ${sevenDaysAgo}
SORT file.mtime DESC
LIMIT 15
\`\`\`

## 已安装插件（${plugins.length}个）

${pluginList}
${(() => { const tasks = snapExt.tasks || { pending: [], done: [] }; const pendRows = tasks.pending.slice(0, 20).map(t => `| ${t.file} | ${t.text} |`).join('\n'); const doneRows = tasks.done.slice(0, 20).map(t => `| ${t.file} | ${t.text} |`).join('\n'); return `\n## ✅ 待办事项\n\n### 待完成（${tasks.pending.length}）\n| 文件 | 任务 |\n|------|------|\n${pendRows || '| - | - |'}\n\n### 已完成（${tasks.done.length}）\n| 文件 | 任务 |\n|------|------|\n${doneRows || '| - | - |'}\n`; })()}
${tagPanoramaSection}
${trendsSection}
${networkSection}
${inboxSection}
${pluginActivitySection}
${timeHeatmapSection}
${sleepingSection}
${viewHeatmapSection}
---

*此文件由 Laofan 插件自动维护，${updateCycleText}*
*手动刷新：在 Obsidian 命令面板运行"刷新元数据快照"*
`;
        const snapshotPath = this.plugin.settings.metadataSnapshotPath || DEFAULT_METADATA_SNAPSHOT_PATH;
        await this.upsertFile(snapshotPath + '.md', md);
    }

    // ============ 5 个扩展维度采集方法 ============

    /** 🏷️ 标签全景 */
    collectTagPanorama(fileMetas) {
        // 统计每个标签的使用次数和最近使用时间
        const tagMap = new Map();
        for (const f of fileMetas) {
            for (const tag of f.tags) {
                const entry = tagMap.get(tag) || { count: 0, lastUsed: null };
                entry.count++;
                if (!entry.lastUsed || f.modified > entry.lastUsed) entry.lastUsed = new Date(f.modified).toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' });
                tagMap.set(tag, entry);
            }
        }
        const tags = [...tagMap.entries()].map(([tag, data]) => ({ tag, count: data.count, lastUsed: data.lastUsed }))
            .sort((a, b) => b.count - a.count);

        // 无标签文件
        const exclude = (this.plugin.settings.tagSuggestionExclude || '').split(',').map(s => s.trim()).filter(Boolean);
        const untaggedFiles = fileMetas.filter(f => f.tags.length === 0).map(f => {
            const folderParts = f.folder.split('/');
            let suggestedTag = folderParts[folderParts.length - 1] || '';
            if (exclude.includes(suggestedTag)) suggestedTag = folderParts.length > 1 ? folderParts[folderParts.length - 2] : '';
            return { name: f.name, folder: f.folder, suggestedTag };
        });

        return {
            tags,
            untaggedFiles,
            untaggedCount: untaggedFiles.length,
            untaggedPct: fileMetas.length > 0 ? ((untaggedFiles.length / fileMetas.length) * 100).toFixed(1) : '0',
        };
    }

    /** 📈 趋势变化 */
    async collectTrends(currentFolderStats, fileMetas) {
        let baseline = null;
        let prevGenerated = null;
        try {
            const path = '.obsidian/metadata-vault.json';
            if (await this.app.vault.adapter.exists(path)) {
                const previous = JSON.parse(await this.app.vault.adapter.read(path));
                prevGenerated = previous.generated || null;
                baseline = previous.extensions?.trends?.previousBaseline || null;
                if (!baseline && previous.folders && previous.files) {
                    const folderCounts = {};
                    for (const pf of previous.folders) folderCounts[pf.folder] = pf.fileCount;
                    const tagCounts = {};
                    for (const pf of previous.files) {
                        if (pf.tags) for (const t of pf.tags) tagCounts[t] = (tagCounts[t] || 0) + 1;
                    }
                    baseline = { folderCounts, tagCounts };
                }
            }
        } catch { /* ignore */ }

        const now = Date.now();
        const dayMs = 86400000;
        const periods = [7, 30, 90].map(d => ({
            label: `过去 ${d} 天`, days: d,
            count: fileMetas.filter(f => (now - f.created) / dayMs <= d).length,
        }));

        const curFolderCounts = {};
        for (const f of currentFolderStats) curFolderCounts[f.folder] = f.fileCount;
        const curTagCounts = {};
        for (const f of fileMetas) for (const t of f.tags) curTagCounts[t] = (curTagCounts[t] || 0) + 1;

        if (!baseline) {
            return {
                firstRun: true, periods, prevGenerated: null,
                _nextBaseline: { folderCounts: curFolderCounts, tagCounts: curTagCounts },
            };
        }

        const folderGrowth = [];
        const allFolders = new Set([...Object.keys(curFolderCounts), ...Object.keys(baseline.folderCounts || {})]);
        for (const folder of allFolders) {
            const cur = curFolderCounts[folder] || 0;
            const prev = baseline.folderCounts[folder] || 0;
            if (cur !== prev) folderGrowth.push({ folder, previous: prev, current: cur, change: cur - prev });
        }
        folderGrowth.sort((a, b) => b.change - a.change);

        const tagGrowth = [];
        const allTags = new Set([...Object.keys(curTagCounts), ...Object.keys(baseline.tagCounts || {})]);
        for (const tag of allTags) {
            const cur = curTagCounts[tag] || 0;
            const prev = baseline.tagCounts[tag] || 0;
            if (cur !== prev) tagGrowth.push({ tag, previous: prev, current: cur, change: cur - prev });
        }
        tagGrowth.sort((a, b) => b.change - a.change);

        const staleFolders = [];
        const folderLastActive = new Map();
        for (const f of fileMetas) {
            const folder = f.folder;
            const last = folderLastActive.get(folder) || 0;
            if (f.created > last) folderLastActive.set(folder, f.created);
        }
        for (const [folder, lastActive] of folderLastActive) {
            const daysSince = (now - lastActive) / dayMs;
            if (daysSince >= 30) staleFolders.push({
                folder, daysStale: Math.floor(daysSince),
                lastActive: new Date(lastActive).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
            });
        }
        staleFolders.sort((a, b) => b.daysStale - a.daysStale);

        return {
            firstRun: false, prevGenerated,
            folderGrowth: folderGrowth.slice(0, 10),
            tagGrowth: tagGrowth.slice(0, 10),
            staleFolders: staleFolders.slice(0, 10),
            periods,
            _nextBaseline: { folderCounts: curFolderCounts, tagCounts: curTagCounts },
        };
    }

    /** 🔗 知识网络 */
    collectKnowledgeNetwork(fileMetas) {
        const resolvedLinks = this.app.metadataCache.resolvedLinks || {};
        const unresolvedLinks = this.app.metadataCache.unresolvedLinks || {};
        const inlinkCounts = {};
        for (const [source, targets] of Object.entries(resolvedLinks)) {
            for (const target of Object.keys(targets)) {
                inlinkCounts[target] = (inlinkCounts[target] || 0) + 1;
            }
        }

        const fileMap = new Map(fileMetas.map(f => [f.path, f]));

        // 枢纽笔记
        const hubs = fileMetas.map(f => ({
            name: f.name, folder: f.folder,
            inlinks: inlinkCounts[f.path] || 0,
            outlinks: f.outlinks,
        })).filter(h => h.inlinks > 0).sort((a, b) => b.inlinks - a.inlinks).slice(0, 20);

        // 孤立笔记
        const orphanMinSize = this.plugin.settings.orphanMinSize || 500;
        const orphans = fileMetas.filter(f => {
            if (inlinkCounts[f.path]) return false;
            if (f.sizeBytes < orphanMinSize) return false;
            const folderName = f.folder.split('/').pop() || '';
            if (/模板|template/i.test(folderName)) return false;
            return true;
        }).map(f => ({ name: f.name, size: f.sizeBytes, folder: f.folder }));

        // 死链接
        const deadLinks = [];
        for (const [source, targets] of Object.entries(unresolvedLinks)) {
            for (const target of Object.keys(targets)) {
                deadLinks.push({ source: source.split('/').pop() || source, target });
            }
        }

        // 桥接笔记
        const bridges = fileMetas.map(f => {
            const cache = this.app.metadataCache.getFileCache(this.app.vault.getAbstractFileByPath(f.path));
            const outFiles = cache?.links?.map(l => l.link) || [];
            const domains = new Set(outFiles.map(link => { const p = link.split('/'); return p.length > 1 ? p[0] : null; }).filter(Boolean));
            return { name: f.name, links: outFiles.length, crossDomains: domains.size };
        }).filter(b => b.crossDomains >= 2).sort((a, b) => b.crossDomains - a.crossDomains).slice(0, 10);

        return { hubs, orphans, deadLinks: deadLinks.slice(0, 20), bridges };
    }

    /** 📥 疑似收件箱 */
    detectInboxes(fileMetas) {
        // 按文件夹分组
        const folderFiles = new Map();
        for (const f of fileMetas) {
            if (!folderFiles.has(f.folder)) folderFiles.set(f.folder, []);
            folderFiles.get(f.folder).push(f);
        }

        // 用户手动指定
        const manualPaths = (this.plugin.settings.inboxManualPaths || '').split('\n').map(s => s.trim()).filter(Boolean);
        if (manualPaths.length > 0) {
            const candidates = [];
            for (const fp of manualPaths) {
                const files = folderFiles.get(fp) || [];
                if (files.length === 0) continue;
                const weekNew = files.filter(f => (Date.now() - f.created) / 86400000 <= 7).length;
                const oldestFile = files.reduce((a, b) => a.created < b.created ? a : b);
                candidates.push({
                    folder: fp, totalFiles: files.length, weekNew,
                    oldestFile: oldestFile.name,
                });
            }
            return { candidates, ageDistribution: this._calcAgeDistribution(fileMetas) };
        }

        // 自动发现
        const scored = [];
        for (const [folder, files] of folderFiles) {
            let score = 0;
            if (/收件箱|inbox|未分类|待处理/i.test(folder)) score += 10;
            const ages = files.map(f => (Date.now() - f.created) / 86400000);
            const avg = ages.reduce((s, v) => s + v, 0) / ages.length;
            const variance = ages.reduce((s, v) => s + (v - avg) ** 2, 0) / ages.length;
            if (variance > 100) score += 5;
            const avgLinks = files.reduce((s, f) => s + f.outlinks, 0) / files.length;
            if (avgLinks < 1) score += 3;
            scored.push({ folder, score, files });
        }

        const candidates = scored.filter(s => s.score > 10).map(s => {
            const weekNew = s.files.filter(f => (Date.now() - f.created) / 86400000 <= 7).length;
            const oldestFile = s.files.reduce((a, b) => a.created < b.created ? a : b);
            return { folder: s.folder, totalFiles: s.files.length, weekNew, oldestFile: oldestFile.name };
        });

        return {
            candidates,
            ageDistribution: this._calcAgeDistribution(fileMetas),
        };
    }

    _calcAgeDistribution(fileMetas) {
        const now = Date.now();
        const dayMs = 86400000;
        const buckets = [
            { range: '0-7 天', count: 0 },
            { range: '7-30 天', count: 0 },
            { range: '30-90 天', count: 0 },
            { range: '90 天+', count: 0 },
        ];
        for (const f of fileMetas) {
            const ageDays = (now - f.created) / dayMs;
            if (ageDays <= 7) buckets[0].count++;
            else if (ageDays <= 30) buckets[1].count++;
            else if (ageDays <= 90) buckets[2].count++;
            else buckets[3].count++;
        }
        const total = fileMetas.length || 1;
        return buckets.map(b => ({ ...b, pct: ((b.count / total) * 100).toFixed(1) }));
    }

    /** 🔌 插件活跃度 */
    collectPluginActivity() {
        const enabledPlugins = this.app.plugins.enabledPlugins || new Set();
        const allPlugins = this.app.plugins.manifests || {};
        const results = [];
        const maybeUnused = [];

        for (const [id, manifest] of Object.entries(allPlugins)) {
            const enabled = enabledPlugins.has(id);
            let signal = '未知';
            let activity = '未知';

            // 特殊检测
            if (id === 'dataview') {
                const mdFiles = this.app.vault.getMarkdownFiles();
                let dvCount = 0;
                for (const f of mdFiles.slice(0, 200)) {
                    const cache = this.app.metadataCache.getFileCache(f);
                    if (cache?.sections?.some(s => s.type === 'code' && s.lang === 'dataview')) dvCount++;
                    if (dvCount > 5) break;
                }
                signal = dvCount > 0 ? '检测到 dataview 代码块' : '未检测到使用';
                activity = dvCount > 0 ? '活跃' : '可能未使用';
            } else if (id === 'templater') {
                try {
                    const tpSettings = this.app.plugins.plugins[id]?.data || {};
                    if (tpSettings.template_folder) {
                        const folder = this.app.vault.getAbstractFileByPath(tpSettings.template_folder);
                        signal = folder ? '模板文件夹存在' : '模板文件夹不存在';
                        activity = folder ? (folder.children?.length > 0 ? '活跃' : '可能未使用') : '可能未使用';
                    } else {
                        signal = '未配置模板文件夹';
                        activity = '未知';
                    }
                } catch { signal = '无法检测'; activity = '未知'; }
            } else if (id === 'excalidraw') {
                const mdFiles = this.app.vault.getMarkdownFiles();
                let exCount = 0;
                for (const f of mdFiles.slice(0, 200)) {
                    if (f.extension === 'excalidraw' || f.name.includes('Excalidraw')) exCount++;
                    if (exCount > 3) break;
                }
                signal = exCount > 0 ? '检测到 Excalidraw 文件' : '未检测到使用';
                activity = exCount > 0 ? '活跃' : '可能未使用';
            } else if (id === 'obsidian-icon-folder') {
                // 通用检测：检查插件 data.json 修改时间
                try {
                    const pluginDir = this.app.vault.configDir + '/plugins/' + id;
                    if (this.app.vault.adapter.exists(pluginDir + '/data.json')) {
                        // can't easily get mtime via adapter, so we check if the plugin exists
                        signal = '插件已启用';
                        activity = '活跃';
                    }
                } catch { signal = '无法检测'; }
            }

            // 通用兜底
            if (signal === '未知') {
                signal = enabled ? '已启用' : '已禁用';
                activity = enabled ? '活跃' : '未使用';
            }

            results.push({ name: manifest.name || id, id, enabled, signal, activity });
            if (activity === '可能未使用') {
                maybeUnused.push({ name: manifest.name || id, id, reason: signal });
            }
        }

        return { plugins: results, maybeUnused };
    }

    collectTasks() {
        const pending = [];
        const done = [];
        const mdFiles = this.app.vault.getMarkdownFiles();
        const seen = new Set();
        for (const f of mdFiles) {
            const cache = this.app.metadataCache.getFileCache(f);
            const file = f.path.split('/').pop().replace(/\.md$/, '');
            if (cache?.listItems) {
                for (const item of cache.listItems) {
                    if (item.task) {
                        const text = (item.text || '').trim();
                        if (!text) continue;
                        const key = f.path + ':' + text;
                        if (seen.has(key)) continue;
                        seen.add(key);
                        if (item.task === 'x' || item.task === 'X') {
                            done.push({ file, text, path: f.path });
                        } else {
                            pending.push({ file, text, path: f.path });
                        }
                    }
                }
            }
        }
        return { pending, done };
    }
    /** ✅ 异步扫描待办（补充 listItems 未覆盖的文件） */
    async collectTasksAsync() {
        const pending = [];
        const done = [];
        const mdFiles = this.app.vault.getMarkdownFiles();
        const seen = new Set();
        const taskRe = /^[ \t]*- \[([ xX])\]\s+(.+)$/gm;
        for (const f of mdFiles) {
            const cache = this.app.metadataCache.getFileCache(f);
            const file = f.path.split('/').pop().replace(/\.md$/, '');
            // 先从 listItems 收集
            if (cache?.listItems) {
                for (const item of cache.listItems) {
                    if (item.task) {
                        const text = (item.text || '').trim();
                        if (!text) continue;
                        const key = f.path + ':' + text;
                        if (seen.has(key)) continue;
                        seen.add(key);
                        if (item.task === 'x' || item.task === 'X') done.push({ file, text, path: f.path });
                        else pending.push({ file, text, path: f.path });
                    }
                }
            }
            // 如果 listItems 没扫到任务，尝试读文件内容
            if (!cache?.listItems || cache.listItems.length === 0) {
                try {
                    const content = await this.app.vault.cachedRead(f);
                    if (!content) continue;
                    let m;
                    taskRe.lastIndex = 0;
                    while ((m = taskRe.exec(content)) !== null) {
                        const status = m[1]; const text = m[2].trim();
                        if (!text) continue;
                        const key = f.path + ':' + text;
                        if (seen.has(key)) continue;
                        seen.add(key);
                        if (status === 'x' || status === 'X') done.push({ file, text, path: f.path });
                        else pending.push({ file, text, path: f.path });
                    }
                } catch (e) { /* skip unreadable files */ }
            }
        }
        return { pending, done };
    }

    /** 🕐 活跃时段热力图 */
    collectTimeHeatmap(fileMetas) {
        const slots = ['0-6时', '6-12时', '12-18时', '18-24时'];
        const counts = [0, 0, 0, 0];
        for (const f of fileMetas) {
            const hour = new Date(f.modified).getHours();
            if (hour < 6) counts[0]++;
            else if (hour < 12) counts[1]++;
            else if (hour < 18) counts[2]++;
            else counts[3]++;
        }
        return slots.map((slot, i) => ({ slot, count: counts[i] }));
    }

    /** 🏚️ 沉睡笔记（>30天未修改 + 无标签） */
    collectSleepingNotes(fileMetas) {
        const thirtyDaysAgo = Date.now() - 30 * 86400000;
        return fileMetas
            .filter(f => f.modified < thirtyDaysAgo && f.tags.length === 0)
            .map(f => ({
                name: f.name,
                folder: f.folder,
                daysIdle: Math.floor((Date.now() - f.modified) / 86400000),
                size: f.sizeBytes,
            }))
            .sort((a, b) => b.daysIdle - a.daysIdle);
    }

    /** 📈 查看热度变化（本周 vs 上周） */
    collectViewHeatmap(fileMetas) {
        const timestamps = this.plugin.viewTimestamps || {};
        const now = Date.now();
        const weekMs = 7 * 86400000;
        const results = [];
        for (const f of fileMetas) {
            const ts = timestamps[f.path] || [];
            const thisWeek = ts.filter(t => now - t < weekMs).length;
            const lastWeek = ts.filter(t => now - t >= weekMs && now - t < weekMs * 2).length;
            if (thisWeek > 0 || lastWeek > 0) {
                results.push({
                    name: f.name, thisWeek, lastWeek,
                    change: thisWeek - lastWeek,
                    trend: thisWeek > lastWeek ? '📈' : thisWeek < lastWeek ? '📉' : '➡️',
                });
            }
        }
        return results.sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 10);
    }

    /** 生成 HTML 仪表盘（注入真实数据到模板） */
    async generateDashboard(vaultStats, fileMetas, folderStats, pluginList, snapExt) {
        try {
            // 模板路径：vault 根目录的 laofan_Obsidian.html
            const templatePath = 'laofan_Obsidian.html';
            if (!(await this.app.vault.adapter.exists(templatePath))) {
                console.log('[Laofan] Dashboard template not found, skip.');
                return;
            }
            const template = await this.app.vault.adapter.read(templatePath);
            if (!template.includes('__VAULT_DATA_PLACEHOLDER__')) {
                console.log('[Laofan] Dashboard template has no placeholder, skip.');
                return;
            }
            // 构造与 metadata-vault.json 一致的数据对象
            const jsonData = JSON.stringify({
                version: '1.0',
                generated: new Date().toISOString(),
                vault: { ...vaultStats, name: this.app.vault.getName() || 'NAS笔记' },
                folders: folderStats,
                files: fileMetas.map(f => ({
                    path: f.path, name: f.name, folder: f.folder,
                    totalOpens: f.totalOpens, tags: f.tags, outlinks: f.outlinks, inlinks: f.inlinks,
                    sizeBytes: f.sizeBytes, created: f.created, modified: f.modified,
                })),
                plugins: pluginList,
                extensions: snapExt,
                viewTimestamps: this.plugin.viewTimestamps || {},
            });
            const html = template.replace('__VAULT_DATA_PLACEHOLDER__', jsonData);
            const outputPath = 'laofan_Obsidian_dashboard.html';
            await this.app.vault.adapter.write(outputPath, html);
            console.log('[Laofan] Dashboard HTML generated → ' + outputPath);
        } catch (e) {
            console.error('[Laofan] Dashboard generation failed:', e);
        }
    }

    async upsertFile(path, content) {
        try {
            const exists = await this.app.vault.adapter.exists(path);
            if (exists) {
                await this.app.vault.adapter.write(path, content);
            } else {
                const parts = path.split('/');
                if (parts.length > 1) {
                    const dir = parts.slice(0, -1).join('/');
                    if (!(await this.app.vault.adapter.exists(dir))) {
                        await this.app.vault.createFolder(dir);
                    }
                }
                await this.app.vault.adapter.write(path, content);
            }
        } catch (e) { console.error('[MetadataCollector] Failed to write:', path, e); }
    }
}

class LaofanPlugin extends Plugin {
    settings = {
        autoScrollToActiveNote: true,
        showThumbnails: true,
        maxTagsDisplay: 3,
        enableDeleteAttachmentPrompt: true,
        enableDeleteFolderPrompt: true,
        showTimeTooltip: true,
        alwaysFocusCurrentTab: true,
        showRibbonIcon: true,
        deepseekApiKey: '',
        webImportDefaultFolder: 'Web Import',
        webImportDownloadImages: false,
        webImportMaxTags: 5,
        webImportPresetTags: ['工作相关', '生活相关', '旅游攻略', '个人成长'],
        webImportLastFolder: '',
        webImportMediaFolder: '',
        webImportMediaLocation: 'current',
        douyinServerUrl: 'http://127.0.0.1:5050',
        douyinWhisperModel: 'small',
        douyinNoteFolder: 'Douyin',
        douyinAttachmentFolder: 'attachments/douyin',
        douyinEmbedVideo: true,
        douyinOpenNoteAfterCreate: true,
        commandOrder: [],
        excludeFolders: [],
        // 功能开关
        enableViewCount: true,
        enableStatusBar: true,
        enableSortButton: true,
        enableNoteInfoSidebar: true,
        enableSameTagRecommend: true,
        enableAISmartLinks: true,
        enableGlobalAdoptedTags: true,
        enableMetadataSnapshot: true,
        metadataSnapshotPath: DEFAULT_METADATA_SNAPSHOT_PATH,
        metadataSnapshotUpdateOnOpen: true,
        metadataSnapshotMinIntervalHours: 6,
        enableTagPanorama: true,
        enableTrendComparison: true,
        enableKnowledgeNetwork: true,
        enableInboxDetection: true,
        enablePluginActivity: true,
        inboxManualPaths: '',
        tagSuggestionExclude: '附件,assets,images,模板,template',
        orphanMinSize: 500,
        enableTimeHeatmap: true,
        enableSleepingNotes: true,
        enableViewHeatmap: true,
        enableStorageStats: true,
        enableLinkDisplay: true,
        enableTagDisplay: true,
        enableNoteInfo: true,
        // 文件夹计数设置
        enableFolderCount: true,          // 是否在文件资源管理器显示笔记数
        folderCountShowAll: true,         // 折叠时也显示
        folderCountRootFolder: false,     // 是否显示根目录计数
        folderCountNoBg: false,           // 无背景样式（只显示文字颜色）
        explorerSearchIncludeHtml: false,
        enableNewCount: true,             // 显示未读笔记计数
        // 文件清理设置
        enableCleanup: true,              // 文件清理功能开关
        cleanupExcludeFolders: ['.obsidian', '.trash'],        // 排除的文件夹路径（不扫描这些目录）
    };

    // 查看次数统计
    viewCounts = {};
    viewTimestamps = {};
    unreadNotes = new Set();
    unreadScanAt = 0;

    // AI 推荐缓存 { [filePath]: { timestamp, content, recommendations, suggestedTags } }
    aiCache = {};

    // 累计消耗Tokens
    aiTotalTokens = 0;

    // 全局已采纳标签 { tagName: true }
    adoptedTags = {};

    // 元数据收集模块相关
    _metadataResult = null;           // 缓存的元数据结果（供 UI 显示）
    metadataCollector = null;         // MetadataCollector 实例

    // 标签计数缓存（避免每次切换笔记扫描全部文件）
    _tagCounts = {};                  // { '#tag': count }

    /** 刷新标签计数缓存（增量更新，非全量扫描） */
    refreshTagCounts() {
        this._tagCounts = {};
        const allMdFiles = this.app.vault.getMarkdownFiles();
        for (const md of allMdFiles) {
            const cache = this.app.metadataCache.getFileCache(md);
            if (!cache) continue;
            const fileTags = new Set();
            (cache.tags || []).forEach(t => fileTags.add(t.tag));
            const fm = cache.frontmatter;
            if (fm && fm.tags) {
                const fmTags = Array.isArray(fm.tags) ? fm.tags : [fm.tags];
                fmTags.forEach(t => {
                    const tag = typeof t === 'string' ? (t.startsWith('#') ? t : '#' + t) : '';
                    if (tag) fileTags.add(tag);
                });
            }
            fileTags.forEach(t => { this._tagCounts[t] = (this._tagCounts[t] || 0) + 1; });
        }
    }

    // 文件列表多选状态
    fileExplorerSelectedFiles = new Set();  // 选中的文件路径集合
    fileExplorerLastClickedFile = null;     // 上次点击的文件路径（用于 Shift 范围选择）

    async loadSettings() {
        const data = await this.loadData() || {};
        this.settings = Object.assign({}, this.settings, data);
        if (this.settings.metadataSnapshotPath === 'Agent系统/Agent元数据快照-来自laofan插件') {
            this.settings.metadataSnapshotPath = DEFAULT_METADATA_SNAPSHOT_PATH;
        }
        this.fileVersions = data.fileVersions || {};
        // viewCounts 从缓存文件加载（持久化）
        await this.loadCache();
    }

    // 从独立缓存文件加载数据
    async loadCache() {
        try {
            const cachePath = this.manifest.dir + '/laofan-cache.json';
            const cacheData = await this.app.vault.adapter.read(cachePath);
            if (cacheData) {
                const parsed = JSON.parse(cacheData);
                this.aiCache = parsed.aiCache || {};
                this.aiTotalTokens = parsed.aiTotalTokens || 0;
                this.adoptedTags = parsed.adoptedTags || {};
                this.viewCounts = parsed.viewCounts || {};
                this.viewTimestamps = parsed.viewTimestamps || {};
                this.unreadNotes = new Set(Array.isArray(parsed.unreadNotes) ? parsed.unreadNotes : []);
                this.unreadScanAt = Number(parsed.unreadScanAt) || 0;
                // 兼容旧数据：从 data.json 迁移
            }
        } catch (e) {
            // 缓存文件不存在，尝试从旧数据迁移
            const data = await this.loadData() || {};
            this.aiCache = data.aiCache || {};
            this.aiTotalTokens = data.aiTotalTokens || 0;
            this.adoptedTags = data.adoptedTags || {};
            this.viewCounts = data.viewCounts || {};
            this.viewTimestamps = data.viewTimestamps || {};
            await this.saveCache(); // 迁移到新文件
        }

        // 一次性迁移：读取 view-count 插件的历史数据
        if (!this._viewCountMigrated) {
            this._viewCountMigrated = true;
            try {
                const vcPath = '.obsidian/view-count.json';
                const exists = await this.app.vault.adapter.exists(vcPath);
                if (exists) {
                    const vcRaw = await this.app.vault.adapter.read(vcPath);
                    const vcData = JSON.parse(vcRaw);
                    // view-count.json 结构: { items: [{ path, totalTimesOpened, uniqueDaysOpened, openLogs }] }
                    const items = vcData.items || [];
                    let merged = 0;
                    for (const item of items) {
                        const path = item.path;
                        const vcCount = item.totalTimesOpened || 0;
                        if (path && vcCount > 0 && (!this.viewCounts[path] || vcCount > this.viewCounts[path])) {
                            this.viewCounts[path] = vcCount;
                            merged++;
                        }
                    }
                    if (merged > 0) {
                        console.log(`[Laofan] 已从 view-count.json 迁移 ${merged} 条查看记录`);
                        await this.saveCache();
                    }
                }
            } catch (e) {
                console.warn('[Laofan] 读取 view-count.json 失败（可忽略）:', e);
            }
        }
    }

    // 保存缓存到独立文件
    async saveCache() {
        try {
            const cachePath = this.manifest.dir + '/laofan-cache.json';
            const cacheData = JSON.stringify({
                aiCache: this.aiCache,
                aiTotalTokens: this.aiTotalTokens,
                adoptedTags: this.adoptedTags,
                viewCounts: this.viewCounts,
                viewTimestamps: this.viewTimestamps,
                unreadNotes: [...this.unreadNotes],
                unreadScanAt: this._unreadTrackingStarted ? Date.now() : this.unreadScanAt
            });
            const write = () => this.app.vault.adapter.write(cachePath, cacheData);
            this._cacheWrite = (this._cacheWrite || Promise.resolve()).catch(() => {}).then(write);
            await this._cacheWrite;
        } catch (e) {
            console.error('Laofan: 保存缓存失败', e);
        }
    }

    async saveSettings() {
        await this.saveData({ ...this.settings, fileVersions: this.fileVersions });
        await this.saveCache();
        // 通知所有视图更新设置
        const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
        leaves.forEach(leaf => {
            if (leaf.view instanceof NotesListView) {
                leaf.view.updateSettings(this.settings);
            }
        });
    }

    // ============ 元数据收集方法 ============

    /** 手动刷新元数据快照 */
    async refreshMetadataSnapshot() {
        if (!this.metadataCollector) {
            this.metadataCollector = new MetadataCollector(this);
        }
        try {
            const result = await this.metadataCollector.refresh();
            if (result) {
                new Notice(
                    `元数据快照已更新\n` +
                    `${result.vaultStats.totalFiles} 篇笔记 | ` +
                    `${result.vaultStats.totalOpens} 次打开 | ` +
                    `${result.folderStats.length} 个文件夹`
                );
            } else {
                new Notice('元数据已是最新，无需更新');
            }
        } catch (e) {
            new Notice('元数据收集失败，请查看控制台');
            console.error('[Laofan] Metadata refresh error:', e);
        }
    }

    /** 打开快照文件 */
    openSnapshotFile() {
        const path = this.settings.metadataSnapshotPath || DEFAULT_METADATA_SNAPSHOT_PATH;
        const file = this.app.vault.getAbstractFileByPath(path + '.md');
        if (file) {
            this.app.workspace.getLeaf().openFile(file);
        } else {
            new Notice('快照文件不存在，请先刷新元数据快照');
        }
    }

    /** 自动检查是否需要刷新（启动时调用） */
    async checkMetadataRefresh() {
        try {
            const collector = new MetadataCollector(this);
            const result = await collector.run(false);
            if (result) {
                console.log('[Laofan] 元数据快照自动生成:', result.vaultStats);
            }
        } catch (e) {
            console.warn('[Laofan] 元数据自动检查失败:', e);
        }
    }

    // ============ 文件夹计数 ============

    /** 在文件资源管理器中显示每个文件夹的笔记数量 */
    initializeUnreadNotes() {
        if (this._unreadTrackingStarted) return;
        const files = this.app.vault.getMarkdownFiles();
        const paths = new Set(files.map(file => file.path));
        for (const path of this.unreadNotes) {
            if (!paths.has(path)) this.unreadNotes.delete(path);
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const now = Date.now();
        const since = this.unreadScanAt ? Math.min(this.unreadScanAt, now) : today.getTime();
        for (const file of files) {
            const created = file.stat.ctime;
            if (created < since || created > now) continue;
            const viewed = this.viewTimestamps[file.path]?.some(time => time >= created);
            if (!viewed) this.unreadNotes.add(file.path);
        }
        const activeFile = this.app.workspace.getActiveFile();
        if (activeFile) this.unreadNotes.delete(activeFile.path);
        this._unreadTrackingStarted = true;
        void this.saveCache();
    }

    registerFolderNoteCounts() {
        if (!this.settings.enableFolderCount) return;

        // 根据设置控制展开文件夹是否显示计数
        if (this.settings.folderCountShowAll) {
            document.body.addClass('laofan-show-all-count');
        } else {
            document.body.removeClass('laofan-show-all-count');
        }
        // 徽章背景样式
        if (this.settings.folderCountNoBg) {
            document.body.addClass('laofan-count-no-bg');
        } else {
            document.body.removeClass('laofan-count-no-bg');
        }

        this.initializeUnreadNotes();

        const updateCounts = () => {
            try {
                const mdFiles = this.app.vault.getMarkdownFiles();
                const counts = Object.create(null);
                const newCounts = Object.create(null);
                const enableNew = this.settings.enableNewCount;

                for (const file of mdFiles) {
                    const unread = enableNew && this.unreadNotes.has(file.path);
                    let folder = file.parent;
                    while (folder) {
                        const path = folder.path;
                        if (path !== '/' || this.settings.folderCountRootFolder) {
                            counts[path] = (counts[path] || 0) + 1;
                            if (unread) newCounts[path] = (newCounts[path] || 0) + 1;
                        }
                        folder = folder.parent;
                    }
                }

                // 遍历文件夹标题
                const titleEls = document.querySelectorAll('.nav-folder-title');
                for (const titleEl of titleEls) {
                    const folderEl = titleEl.closest('.nav-folder');
                    let path = folderEl?.getAttribute('data-path') || titleEl.getAttribute('data-path') || '';

                    if ((!path || path === '/') && !this.settings.folderCountRootFolder) {
                        titleEl.removeAttribute('data-count');
                        titleEl.removeAttribute('data-new-count');
                        continue;
                    }

                    const count = counts[path] || 0;
                    if (count > 0) {
                        titleEl.setAttribute('data-count', String(count));
                    } else {
                        titleEl.removeAttribute('data-count');
                    }

                    if (enableNew) {
                        const newCount = newCounts[path] || 0;
                        if (newCount > 0) {
                            titleEl.setAttribute('data-new-count', String(newCount));
                        } else {
                            titleEl.removeAttribute('data-new-count');
                        }
                    } else {
                        titleEl.removeAttribute('data-new-count');
                    }
                }

                for (const fileEl of document.querySelectorAll('.nav-file-title')) {
                    const path = fileEl.getAttribute('data-path');
                    if (enableNew && this.unreadNotes.has(path)) {
                        fileEl.setAttribute('data-new-file', '1');
                    } else {
                        fileEl.removeAttribute('data-new-file');
                    }
                }
            } catch (e) {
                console.error('[Laofan] 文件夹计数更新失败:', e);
            }
        };

        // 初始更新（延迟确保文件管理器已渲染）
        setTimeout(updateCounts, 500);

        this.registerEvent(this.app.vault.on('create', file => {
            if (file instanceof TFile && file.extension === 'md') {
                this.unreadNotes.add(file.path);
                void this.saveCache();
            }
            updateCounts();
        }));
        this.registerEvent(this.app.vault.on('delete', file => {
            let changed = this.unreadNotes.delete(file.path);
            if (file instanceof TFolder) {
                for (const path of this.unreadNotes) {
                    if (path.startsWith(file.path + '/')) changed = this.unreadNotes.delete(path) || changed;
                }
            }
            if (changed) void this.saveCache();
            updateCounts();
        }));
        this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
            let changed = this.unreadNotes.delete(oldPath);
            if (changed && file instanceof TFile && file.extension === 'md') this.unreadNotes.add(file.path);
            if (file instanceof TFolder) {
                for (const path of [...this.unreadNotes]) {
                    if (!path.startsWith(oldPath + '/')) continue;
                    this.unreadNotes.delete(path);
                    this.unreadNotes.add(file.path + path.slice(oldPath.length));
                    changed = true;
                }
            }
            if (changed) void this.saveCache();
            updateCounts();
        }));

        this.registerEvent(this.app.workspace.on('file-open', file => {
            if (file && this.unreadNotes.delete(file.path)) {
                updateCounts();
                void this.saveCache();
            }
        }));

        // 布局变化（展开/折叠文件夹）
        this.registerEvent(this.app.workspace.on('layout-change', () => {
            setTimeout(updateCounts, 100);
        }));

        // MutationObserver 兜底（带重试）
        const tryAttachObserver = (retries = 3) => {
            const container = document.querySelector('.nav-files-container');
            if (container) {
                const observer = new MutationObserver(() => {
                    clearTimeout(this._folderCountTimer);
                    this._folderCountTimer = setTimeout(updateCounts, 100);
                });
                observer.observe(container, { childList: true, subtree: true });
                this._folderCountObserver = observer;
            } else if (retries > 0) {
                setTimeout(() => tryAttachObserver(retries - 1), 1000);
            }
        };
        setTimeout(() => tryAttachObserver(3), 600);
    }

    // ===== AI 生成标识（frontmatter ai: true）=====
    isAiGeneratedFile(file) {
        if (!(file instanceof TFile)) return false;
        // 本库 HTML 报告/工作台均由 AI 或脚本生成，统一标 AI
        if (/^html?$/i.test(file.extension)) return true;
        if (file.extension !== 'md') return false;
        const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
        if (!fm) return false;
        const v = fm.ai;
        return v === true || v === 'true' || v === 1 || v === 'yes' || v === '是';
    }

    updateAiBadges() {
        const titles = document.querySelectorAll('.nav-file-title[data-path]');
        this._aiBadgeRendering = true;
        try {
            for (const el of titles) {
                const file = this.app.vault.getAbstractFileByPath(el.getAttribute('data-path') || '');
                const isAi = this.isAiGeneratedFile(file);
                const existing = el.querySelector(':scope > .laofan-ai-badge');
                if (isAi && !existing) {
                    const badge = document.createElement('span');
                    badge.className = 'laofan-ai-badge';
                    badge.textContent = 'AI';
                    badge.title = '此笔记由 AI 生成（frontmatter: ai: true）';
                    el.appendChild(badge);
                } else if (!isAi && existing) {
                    existing.remove();
                }
            }
        } finally {
            this._aiBadgeRendering = false;
        }

        // 卡片视图同步（列表已渲染的项）
        for (const item of document.querySelectorAll('.laofan-note-item[data-file-path]')) {
            const file = this.app.vault.getAbstractFileByPath(item.getAttribute('data-file-path') || '');
            const titleEl = item.querySelector('.laofan-note-title');
            if (!titleEl) continue;
            const isAi = this.isAiGeneratedFile(file);
            const existing = titleEl.querySelector(':scope > .laofan-ai-badge');
            if (isAi && !existing) {
                const badge = document.createElement('span');
                badge.className = 'laofan-ai-badge';
                badge.textContent = 'AI';
                badge.title = '此笔记由 AI 生成（frontmatter: ai: true）';
                titleEl.appendChild(badge);
            } else if (!isAi && existing) {
                existing.remove();
            }
        }

        // 文件树文件夹行：含 AI 笔记的文件夹显示「AI 数量」
        this._aiBadgeRendering = true;
        try {
            const folderCounts = Object.create(null);
            for (const f of this.app.vault.getMarkdownFiles()) {
                if (!this.isAiGeneratedFile(f)) continue;
                let folder = f.parent;
                while (folder) {
                    folderCounts[folder.path] = (folderCounts[folder.path] || 0) + 1;
                    folder = folder.parent;
                }
            }
            for (const el of document.querySelectorAll('.nav-folder-title')) {
                const folderEl = el.closest('.nav-folder');
                const folderPath = folderEl?.getAttribute('data-path') || el.getAttribute('data-path') || '';
                const n = folderCounts[folderPath] || 0;
                const existing = el.querySelector(':scope > .laofan-ai-badge');
                if (n > 0) {
                    if (existing) {
                        const label = 'AI ' + n;
                        if (existing.textContent !== label) {
                            existing.textContent = label;
                            existing.title = `此文件夹内有 ${n} 篇 AI 生成笔记`;
                        }
                    } else {
                        const badge = document.createElement('span');
                        badge.className = 'laofan-ai-badge laofan-ai-badge-folder';
                        badge.textContent = 'AI ' + n;
                        badge.title = `此文件夹内有 ${n} 篇 AI 生成笔记`;
                        el.appendChild(badge);
                    }
                } else if (existing) {
                    existing.remove();
                }
            }
        } finally {
            this._aiBadgeRendering = false;
        }
    }

    registerAiBadges() {
        const refresh = () => {
            clearTimeout(this._aiBadgeTimer);
            this._aiBadgeTimer = setTimeout(() => this.updateAiBadges(), 120);
        };
        this.registerEvent(this.app.workspace.on('layout-change', refresh));
        this.registerEvent(this.app.vault.on('create', refresh));
        this.registerEvent(this.app.vault.on('delete', refresh));
        this.registerEvent(this.app.vault.on('rename', refresh));
        this.registerEvent(this.app.metadataCache.on('changed', refresh));
        this.registerEvent(this.app.metadataCache.on('resolved', refresh));
        const attach = (retries = 5) => {
            const container = document.querySelector('.nav-files-container');
            if (!container) {
                if (retries > 0) setTimeout(() => attach(retries - 1), 800);
                return;
            }
            const observer = new MutationObserver(() => {
                if (this._aiBadgeRendering) return;
                refresh();
            });
            observer.observe(container, { childList: true, subtree: true });
            this._aiBadgeObserver = observer;
            refresh();
        };
        setTimeout(() => attach(), 500);
    }

    async toggleAiMark(file) {
        if (!(file instanceof TFile) || file.extension !== 'md') {
            new Notice('只能标记 Markdown 笔记');
            return;
        }
        const had = this.isAiGeneratedFile(file);
        await this.app.fileManager.processFrontMatter(file, (fm) => {
            if (had) delete fm.ai;
            else fm.ai = true;
        });
        new Notice(had ? `已取消 AI 标识：${file.basename}` : `已标记为 AI 生成：${file.basename}`);
        this.updateAiBadges();
    }

    async batchMarkAiGenerated() {
        const candidates = this.app.vault.getMarkdownFiles().filter(f => {
            if (this.isAiGeneratedFile(f)) return false;
            const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
            if (!fm) return false;
            return Boolean(fm.sources || fm['提取时间'] || fm.generated_by || fm.llm_wiki_folder || fm.generator);
        });
        if (!candidates.length) {
            new Notice('没有找到疑似 AI 生成的笔记');
            return;
        }
        new AiBackfillModal(this.app, candidates.length, async () => {
            let done = 0;
            for (const f of candidates) {
                try {
                    await this.app.fileManager.processFrontMatter(f, (fm) => { fm.ai = true; });
                    done++;
                } catch (e) {
                    console.error('[Laofan] 标记 AI 失败:', f.path, e);
                }
            }
            new Notice(`已标记 ${done} 篇笔记为 AI 生成`);
            this.updateAiBadges();
        }).open();
    }

    // 获取笔记中的所有附件文件（图片和其他文件）
    isCleanupExcluded(path) {
        const configDir = this.app.vault.configDir || '.obsidian';
        const excluded = [configDir, '.trash', ...(this.settings.cleanupExcludeFolders || [])];
        return excluded.some(entry => {
            const folder = entry.replace(/\\/g, '/').replace(/\/+$/, '');
            return folder && (path === folder || path.startsWith(folder + '/'));
        });
    }

    async isEmptyFolder(folder) {
        if (!(folder instanceof TFolder) || folder.isRoot() || folder.children.length) return false;
        try {
            const { files, folders } = await this.app.vault.adapter.list(folder.path);
            return files.length === 0 && folders.length === 0 && folder.children.length === 0;
        } catch (error) {
            console.warn('无法确认文件夹为空:', folder.path, error);
            return false;
        }
    }

    // Return null when the index cannot safely rule out a reference.
    getReferencedPaths(ignoredNotes = new Set()) {
        const references = new Set();
        const metadata = this.app.metadataCache;
        for (const note of this.app.vault.getMarkdownFiles()) {
            if (ignoredNotes.has(note.path)) continue;
            const cache = metadata.getFileCache(note);
            if (!cache) return null;
            for (const path of Object.keys(metadata.resolvedLinks?.[note.path] || {})) references.add(path);
            for (const link of [...(cache.links || []), ...(cache.embeds || []), ...(cache.frontmatterLinks || [])]) {
                const path = link.link?.split(/[|#]/, 1)[0];
                if (!path) continue;
                const target = metadata.getFirstLinkpathDest(path, note.path);
                if (target) references.add(target.path);
            }
        }
        return references;
    }

    getAllAttachments(file) {
        const cache = this.app.metadataCache.getFileCache(file);
        const attachments = new Set();
        for (const embed of cache?.embeds || []) {
            const path = embed.link?.split(/[|#]/, 1)[0];
            if (!path) continue;
            const target = this.app.metadataCache.getFirstLinkpathDest(path, file.path);
            if (target instanceof TFile && !['md', 'markdown', 'canvas', 'base'].includes(target.extension.toLowerCase())) {
                attachments.add(target);
            }
        }
        return [...attachments];
    }

    async openHtmlInBrowser(file) {
        if (this.app.vault.getAbstractFileByPath(file.path) !== file) {
            new Notice('HTML 文件已移动或删除');
            return;
        }
        try {
            if (typeof this.app.openWithDefaultApp === 'function') {
                await this.app.openWithDefaultApp(file.path);
                return;
            }
            const { shell } = require('electron');
            const error = await shell.openPath(this.app.vault.adapter.getFullPath(file.path));
            if (error) throw new Error(error);
        } catch (error) {
            console.error('无法在浏览器中打开 HTML:', error);
            new Notice('无法在浏览器中打开 HTML');
        }
    }

    confirmTrashVaultFile(file) {
        const modal = new Modal(this.app);
        modal.titleEl.setText('删除文件？');
        modal.contentEl.createDiv({ text: file.path });
        modal.contentEl.createEl('p', { text: '文件将移到笔记库的 .trash 文件夹。' });
        const buttons = modal.contentEl.createDiv('modal-button-container');
        buttons.createEl('button', { text: '取消' }).addEventListener('click', () => modal.close());
        const confirm = buttons.createEl('button', { cls: 'mod-warning', text: '移入回收站' });
        confirm.addEventListener('click', async () => {
            confirm.disabled = true;
            try {
                if (await this.trashFile(file)) {
                    modal.close();
                    new Notice('已将文件移入回收站');
                }
            } finally {
                confirm.disabled = false;
            }
        });
        modal.open();
    }

    registerHtmlExplorerGestures() {
        if (!Platform.isDesktopApp) return;
        const handle = event => {
            if (event.defaultPrevented || event.button !== 0 || event.detail === 0
                || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey
                || event.target?.isContentEditable) return;
            const row = event.target?.closest?.('.nav-files-container .nav-file-title[data-path]');
            const path = row?.getAttribute('data-path');
            if (!path || !/\.html?$/i.test(path)) return;
            const { vault, workspace } = this.app;
            const file = vault.getAbstractFileByPath(path);
            if (!(file instanceof TFile)) return;

            event.preventDefault();
            event.stopPropagation();
            clearTimeout(this.htmlExplorerClickTimer);
            if (event.type === 'dblclick') {
                void this.openHtmlInBrowser(file);
            } else if (event.detail === 1) {
                this.htmlExplorerClickTimer = setTimeout(async () => {
                    if (vault.getAbstractFileByPath(file.path) !== file) return;
                    try {
                        await workspace.getLeaf(false).openFile(file, { active: true });
                    } catch (error) {
                        console.error('无法预览 HTML:', error);
                        new Notice('无法预览 HTML');
                    }
                }, HTML_DOUBLE_CLICK_DELAY);
            }
        };
        this.registerDomEvent(document, 'click', handle, true);
        this.registerDomEvent(document, 'dblclick', handle, true);
    }

    promptMoveVaultFile(file, onMoved) {
        new FolderPickerModal(this.app, async targetPath => {
            const { vault, fileManager } = this.app;
            if (vault.getAbstractFileByPath(file.path) !== file) {
                new Notice('文件已移动或删除');
                return;
            }
            const folder = targetPath ? vault.getAbstractFileByPath(targetPath) : vault.getRoot();
            if (!(folder instanceof TFolder)) {
                new Notice('目标目录已移动或删除');
                return;
            }
            if (file.parent === folder) {
                new Notice('文件已在目标目录');
                return;
            }
            const prefix = targetPath ? targetPath + '/' : '';
            let dest = prefix + file.name;
            for (let suffix = 1; vault.getAbstractFileByPath(dest); suffix++) {
                dest = `${prefix}${file.basename}_${suffix}.${file.extension}`;
            }
            try {
                await fileManager.renameFile(file, dest);
                new Notice(`已移动到 ${targetPath || '库根目录'}`);
                await onMoved?.();
            } catch (error) {
                console.error('移动文件失败:', error);
                new Notice('移动文件失败');
            }
        }).open();
    }

    async trashFile(file) {
        if (this.app.vault.getAbstractFileByPath(file.path) !== file) return false;
        try {
            await this.app.vault.trash(file, false);
            return true;
        } catch (error) {
            console.error('移入笔记库回收站失败:', file.path, error);
            new Notice('移入回收站失败：' + file.path);
            return false;
        }
    }

    async trashUnusedAttachments(attachments) {
        let deleted = 0;
        for (const attachment of attachments) {
            const references = this.getReferencedPaths();
            if (references && !references.has(attachment.path) && !this.isCleanupExcluded(attachment.path)) {
                if (await this.trashFile(attachment)) deleted++;
            }
        }
        return deleted;
    }

    // 获取文件夹中的所有笔记文件
    getNotesInFolder(folder) {
        if (!(folder instanceof TFolder)) {
            return [];
        }
        
        const notes = [];
        const allFiles = this.app.vault.getMarkdownFiles();
        
        for (const file of allFiles) {
            // 检查文件是否在指定文件夹中（包括子文件夹）
            if (file.path.startsWith(folder.path + '/')) {
                notes.push(file);
            }
        }
        
        return notes;
    }

    // 获取笔记的标签列表
    getFileTags(file) {
        const cache = this.app.metadataCache.getFileCache(file);
        if (!cache) return [];
        const tags = new Set();
        (cache.tags || []).forEach(t => tags.add(t.tag));
        const fm = cache.frontmatter;
        if (fm && fm.tags) {
            const fmTags = Array.isArray(fm.tags) ? fm.tags : [fm.tags];
            fmTags.forEach(t => {
                const tag = typeof t === 'string' ? (t.startsWith('#') ? t : '#' + t) : '';
                if (tag) tags.add(tag);
            });
        }
        return Array.from(tags);
    }

    // 找出与当前笔记共享相同标签的其他笔记
    getSameTagNotes(file) {
        const currentTags = this.getFileTags(file);
        if (currentTags.length === 0) return [];
        const allMdFiles = this.app.vault.getMarkdownFiles();
        const result = []; // { file, sharedTags }
        for (const md of allMdFiles) {
            if (md.path === file.path) continue;
            const mdTags = this.getFileTags(md);
            const shared = currentTags.filter(t => mdTags.includes(t));
            if (shared.length > 0) {
                result.push({ file: md, sharedTags: shared });
            }
        }
        // 按共享标签数量排序
        result.sort((a, b) => b.sharedTags.length - a.sharedTags.length);
        return result.slice(0, 20); // 最多20条
    }

    // 调用 DeepSeek API 获取 AI 推荐
    async callDeepSeekAPI(file, content, customPrompt = '') {
        const apiKey = this.settings.deepseekApiKey;
        if (!apiKey) return null;

        const allMdFiles = this.app.vault.getMarkdownFiles()
            .filter(f => f.path !== file.path)
            .slice(0, 100)
            .map(f => f.basename);

        const truncatedContent = content.substring(0, 2000);

        let prompt = `你是一个笔记关联分析助手。请分析以下笔记内容，完成两个任务：

任务1：从笔记列表中找出最相关的3-5篇笔记，给出关联理由。
任务2：根据笔记内容，建议3-5个合适的标签。

当前笔记标题：${file.basename}
当前笔记内容：
${truncatedContent}

可选笔记列表：
${allMdFiles.join('、')}`;

        if (customPrompt) {
            prompt += `\n\n用户额外要求：${customPrompt}`;
        }

        prompt += `\n\n请严格按以下JSON格式返回，不要有其他内容：
{
  "recommendations": [
    {"name": "笔记名", "reason": "关联理由"}
  ],
  "suggestedTags": ["标签1", "标签2"]
}`;

        try {
            const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.3,
                    max_tokens: 1000
                })
            });

            if (!response.ok) {
                console.error('DeepSeek API error:', response.status);
                return null;
            }

            const data = await response.json();
            const text = data.choices?.[0]?.message?.content || '';
            const usage = data.usage || {};
            // 提取JSON
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                parsed._tokens = {
                    prompt: usage.prompt_tokens || 0,
                    completion: usage.completion_tokens || 0,
                    total: usage.total_tokens || 0
                };
                return parsed;
            }
            return null;
        } catch (e) {
            console.error('DeepSeek API call failed:', e);
            return null;
        }
    }

    // === 抖音后端提取功能 ===

    async checkDouyinBackend() {
        try {
            const url = this.settings.douyinServerUrl.replace(/\/+$/, '');
            const response = await requestUrl({ url: `${url}/api/health`, method: 'GET' });
            return response.status === 200 && JSON.parse(response.text).success === true;
        } catch (e) {
            return false;
        }
    }

    async extractDouyinContent(url, mode = 'full') {
        const serverUrl = this.settings.douyinServerUrl.replace(/\/+$/, '');
        const response = await requestUrl({
            url: `${serverUrl}/api/video/extract`,
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                url: url,
                model: this.settings.douyinWhisperModel,
                skip_transcribe: mode === 'video_only'
            })
        });
        const data = JSON.parse(response.text);
        if (response.status >= 400 || !data.success) {
            throw new Error(data.error || `HTTP ${response.status}`);
        }
        return data;
    }

    async downloadDouyinFile(vaultPath, serverRelativePath) {
        try {
            const serverUrl = this.settings.douyinServerUrl.replace(/\/+$/, '');
            const response = await requestUrl({
                url: `${serverUrl}/files/${serverRelativePath.replace(/^\//, '')}`,
                method: 'GET'
            });
            const ab = response.arrayBuffer;
            const existing = this.app.vault.getAbstractFileByPath(vaultPath);
            if (existing instanceof TFile) {
                await this.app.vault.modifyBinary(existing, ab);
            } else {
                const dir = vaultPath.split('/').slice(0, -1).join('/');
                if (dir && !this.app.vault.getAbstractFileByPath(dir)) {
                    await this.app.vault.createFolder(dir);
                }
                await this.app.vault.createBinary(vaultPath, ab);
            }
            return true;
        } catch (e) {
            console.error('下载抖音文件失败:', e);
            return false;
        }
    }

    // === 网页内容提取与AI整理功能 ===

    async extractWebContent(url) {
        try {
            const response = await requestUrl({
                url: url,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
            });
            const html = response.text;
            
            const isXHS = url.includes('xiaohongshu.com') || url.includes('xhslink.com');
            if (isXHS) {
                const xhsResult = this.parseXHSContent(html, url);
                if (xhsResult) return xhsResult;
            }
            
            return this.parseHTMLContent(html, url);
        } catch (e) {
            console.error('提取网页内容失败:', e);
            return null;
        }
    }

    parseXHSContent(html, url) {
        const stateMatch = html.match(/window\.__INITIAL_STATE__=(.*?)<\/script>/s);
        if (!stateMatch) return null;
        
        try {
            const jsonStr = stateMatch[1].trim().replace(/undefined/g, 'null');
            const data = JSON.parse(jsonStr);
            const noteKeys = Object.keys(data.note?.noteDetailMap || {});
            
            if (noteKeys.length === 0) return null;
            
            const noteKey = noteKeys[0];
            const note = data.note.noteDetailMap[noteKey].note;
            
            let title = note.title || '';
            if (!title) {
                const titleMatch = html.match(/<title>(.*?)<\/title>/);
                if (titleMatch) {
                    title = titleMatch[1].replace(/\s*-\s*小红书.*$/, '').replace(/\s*_\s*小红书.*$/, '').trim();
                }
            }
            if (!title) {
                const ogTitleMatch = html.match(/<meta\s+(?:property|name)=["']og:title["']\s+content=["']([^"']+)["']/i);
                if (ogTitleMatch) title = ogTitleMatch[1].trim();
            }
            if (!title) {
                const descMatch = html.match(/<meta\s+(?:property|name)=["']description["']\s+content=["']([^"']+)["']/i);
                if (descMatch) {
                    const desc = descMatch[1].trim();
                    title = desc.split(/[,，。！？\n]/)[0].substring(0, 30);
                }
            }
            if (!title && content && content.length > 0) {
                title = content.split(/[,，。！？\n#]/)[0].substring(0, 30).trim();
            }
            if (!title) title = '小红书笔记';
            
            const images = (note.imageList || []).map(img => img.urlDefault || '').filter(url => url && url.startsWith('http'));
            
            const video = note.video;
            const videoUrl = video && video.media && video.media.stream 
                ? (video.media.stream.h264 && video.media.stream.h264.length > 0 
                    ? video.media.stream.h264[0].masterUrl || null 
                    : video.media.stream.h265 && video.media.stream.h265.length > 0 
                        ? video.media.stream.h265[0].masterUrl || null 
                        : null)
                : null;
            
            let content = note.desc || '';
            if (!content) {
                const descMatch = html.match(/<div id="detail-desc" class="desc">([\s\S]*?)<\/div>/);
                content = descMatch ? descMatch[1].replace(/<[^>]+>/g, '').replace(/\[话题\]/g, '').replace(/\[[^\]]+\]/g, '').trim() : '未找到内容';
            }
            
            const tags = (content.match(/#\S+/g) || []).map(t => {
                let tag = t.replace('#', '').trim();
                tag = tag.replace(/\[话题\]#?$/g, '');
                tag = tag.replace(/\[话题\]$/g, '');
                tag = tag.replace(/#$/g, '');
                return tag;
            }).filter(t => t.length > 0);
            
            const isVideo = note.type === 'video';
            
            return {
                title,
                content,
                images,
                videoUrl,
                isVideo,
                tags,
                url,
                source: '小红书',
                isXHS: true
            };
        } catch (e) {
            console.error('解析小红书内容失败:', e);
            return null;
        }
    }

    parseHTMLContent(html, url) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        
        let title = '';
        
        const titleEl = doc.querySelector('title');
        if (titleEl) title = titleEl.textContent.trim();
        
        if (!title) {
            const ogTitleEl = doc.querySelector('meta[property="og:title"]');
            if (ogTitleEl) title = ogTitleEl.getAttribute('content')?.trim() || '';
        }
        
        if (!title) {
            const twitterTitleEl = doc.querySelector('meta[name="twitter:title"]');
            if (twitterTitleEl) title = twitterTitleEl.getAttribute('content')?.trim() || '';
        }
        
        if (!title) {
            const itemPropTitleEl = doc.querySelector('[itemprop="name"]');
            if (itemPropTitleEl) title = itemPropTitleEl.textContent.trim();
        }
        
        if (!title) {
            const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
            if (ogTitleMatch) title = ogTitleMatch[1].trim();
        }
        
        if (!title) {
            const msgTitleMatch = html.match(/var\s+msg_title\s*=\s*["']([^"']+)["']/);
            if (msgTitleMatch) title = msgTitleMatch[1].trim();
        }
        
        if (!title) {
            const h1 = doc.querySelector('h1');
            if (h1) title = h1.textContent.trim();
        }
        
        if (!title) {
            const h2 = doc.querySelector('h2');
            if (h2) title = h2.textContent.trim();
        }
        
        if (!title) {
            const descMeta = doc.querySelector('meta[name="description"]')?.getAttribute('content');
            if (descMeta) title = descMeta.split(/[,，。！？\n]/)[0].substring(0, 30).trim();
        }
        
        title = title.replace(/\s*[-_—|]\s*小红书.*$/, '')
                     .replace(/\s*[-_—|]\s*知乎.*$/, '')
                     .replace(/\s*[-_—|]\s*微信公众号.*$/, '')
                     .replace(/\s*[-_—|]\s*.*$/, '')
                     .trim();
        if (!title) title = '网页笔记';

        const contentSelectors = [
            'article',
            '.article-content',
            '.post-content',
            '.entry-content',
            '.content-body',
            '.article-body',
            '#article-body',
            '.markdown-body',
            '.rich_media_content',
            '.wx_article',
            '.news-content',
            '.article-text',
            '.post-body',
            '.main-content',
            'main',
            '.container'
        ];

        let content = '';
        let container = null;
        
        for (const selector of contentSelectors) {
            container = doc.querySelector(selector);
            if (container) {
                const unwanted = container.querySelectorAll('nav, header, footer, .nav, .header, .footer, .sidebar, .comment, .comments, .share, .related, .recommend, .ad, .advertisement, script, style');
                unwanted.forEach(el => el.remove());
                
                const paragraphs = container.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote');
                const textParts = [];
                paragraphs.forEach(p => {
                    const text = p.textContent.trim();
                    if (text.length > 10) {
                        if (p.tagName.startsWith('H')) {
                            const level = p.tagName.charAt(1);
                            textParts.push(`${'#'.repeat(parseInt(level))} ${text}`);
                        } else if (p.tagName === 'BLOCKQUOTE') {
                            textParts.push(`> ${text}`);
                        } else if (p.tagName === 'LI') {
                            textParts.push(`- ${text}`);
                        } else {
                            textParts.push(text);
                        }
                    }
                });
                content = textParts.join('\n\n');
                if (content.length > 100) break;
            }
        }

        if (!content || content.length < 100) {
            const body = doc.querySelector('body');
            if (body) {
                const unwanted = body.querySelectorAll('script, style, nav, header, footer, iframe, img');
                unwanted.forEach(el => el.remove());
                content = body.textContent.trim();
            }
        }

        const images = [];
        const imgElements = doc.querySelectorAll('img');
        imgElements.forEach(img => {
            const src = img.getAttribute('src') || img.getAttribute('data-src') || img.getAttribute('data-lazy-src');
            if (src && src.startsWith('http')) {
                if (src.includes('.jpg') || src.includes('.jpeg') || src.includes('.png') || src.includes('.gif')) {
                    images.push(src);
                }
            }
        });

        return {
            title,
            content: content.substring(0, 5000),
            images: images.slice(0, 10),
            url,
            source: this.getPlatformName(url, html)
        };
    }

    getPlatformName(url, html) {
        const hostname = new URL(url).hostname;
        
        if (hostname.includes('xiaohongshu.com') || hostname.includes('xhslink.com')) return '小红书';
        if (hostname.includes('mp.weixin.qq.com')) return '微信公众号';
        if (hostname.includes('zhihu.com')) return '知乎';
        if (hostname.includes('bilibili.com')) return 'B站';
        if (hostname.includes('douyin.com')) return '抖音';
        if (hostname.includes('weibo.com')) return '微博';
        if (hostname.includes('toutiao.com')) return '今日头条';
        if (hostname.includes('jianshu.com')) return '简书';
        if (hostname.includes('csdn.net')) return 'CSDN';
        if (hostname.includes('juejin.cn')) return '掘金';
        if (hostname.includes('github.com')) return 'GitHub';
        if (hostname.includes('medium.com')) return 'Medium';
        
        return hostname.replace(/^www\./, '');
    }

    async callAIWebAnalyzer(webContent) {
        const apiKey = this.settings.deepseekApiKey;
        if (!apiKey) return null;

        const truncatedContent = webContent.content.substring(0, 3000);

        const allMdFiles = this.app.vault.getMarkdownFiles()
            .slice(0, 50)
            .map(f => f.basename);

        const prompt = `你是一个专业的笔记整理助手。请分析以下网页内容，完成三个任务：

任务1：生成3-5句精炼的内容摘要。
任务2：根据内容建议5-8个合适的标签（中文标签）。
任务3：从笔记列表中找出最相关的2-4篇笔记，给出关联理由。

网页标题：${webContent.title}
网页内容：
${truncatedContent}

可选笔记列表：
${allMdFiles.join('、')}

请严格按以下JSON格式返回，不要有其他内容：
{
  "summary": "3-5句内容摘要",
  "suggestedTags": ["标签1", "标签2", "标签3"],
  "relatedNotes": [
    {"name": "笔记名", "reason": "关联理由"}
  ]
}`;

        try {
            const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.3,
                    max_tokens: 1500
                })
            });

            if (!response.ok) {
                console.error('DeepSeek API error:', response.status);
                return null;
            }

            const data = await response.json();
            const text = data.choices?.[0]?.message?.content || '';
            const usage = data.usage || {};

            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                parsed._tokens = {
                    prompt: usage.prompt_tokens || 0,
                    completion: usage.completion_tokens || 0,
                    total: usage.total_tokens || 0
                };
                return parsed;
            }
            return null;
        } catch (e) {
            console.error('DeepSeek API call failed:', e);
            return null;
        }
    }

    async downloadMediaFiles(urls, mediaFolder) {
        const downloadedPaths = [];
        
        for (let i = 0; i < urls.length; i++) {
            try {
                const url = urls[i];
                const ext = url.split('.').pop().split('?')[0] || 'jpg';
                const fileName = `web-import-${Date.now()}-${i}.${ext}`;
                const filePath = `${mediaFolder}/${fileName}`;
                
                const response = await requestUrl({
                    url: url,
                    method: 'GET',
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                    }
                });
                
                await this.app.vault.adapter.writeBinary(filePath, response.arrayBuffer);
                downloadedPaths.push(`./media/${fileName}`);
            } catch (e) {
                console.error('下载媒体文件失败:', url, e);
                downloadedPaths.push(url);
            }
        }
        return downloadedPaths;
    }

    async createNoteFromURL(url, options = {}) {
        const {
            downloadImages = false,
            useAI = false,
            targetFolder = '',
            webContent: preExtractedContent = null,
            aiResult: preAnalyzedResult = null,
            selectedTag = ''
        } = options;

        let webContent = preExtractedContent;
        if (!webContent) {
            new Notice('正在提取网页内容...', 3000);
            webContent = await this.extractWebContent(url);
            if (!webContent) {
                new Notice('提取网页内容失败', 3000);
                return null;
            }
        }

        let aiResult = preAnalyzedResult;
        if (!aiResult && useAI && this.settings.deepseekApiKey) {
            new Notice('AI 正在分析内容...', 3000);
            aiResult = await this.callAIWebAnalyzer(webContent);
            if (aiResult) {
                this.aiTotalTokens = (this.aiTotalTokens || 0) + (aiResult._tokens?.total || 0);
                await this.saveCache();
            }
        }

        let images = webContent.images || [];
        let imagePaths = [];
        let videoPath = null;
        const isXHS = webContent.isXHS;
        
        const mediaLocation = this.settings.webImportMediaLocation || 'current';
        let mediaFolder;
        if (mediaLocation === 'root') {
            mediaFolder = this.settings.webImportMediaFolder || 'media';
        } else if (mediaLocation === 'folder') {
            mediaFolder = this.settings.webImportMediaFolder || (targetFolder ? `${targetFolder}/media` : 'media');
        } else {
            // current: 当前文件所在的文件夹
            mediaFolder = targetFolder ? `${targetFolder}/media` : 'media';
        }
        
        if (downloadImages) {
            if (!(await this.app.vault.adapter.exists(mediaFolder))) {
                await this.app.vault.createFolder(mediaFolder);
            }
            
            if (images.length > 0) {
                new Notice('正在下载图片...', 3000);
                imagePaths = await this.downloadMediaFiles(images, mediaFolder);
            }
            
            if (isXHS && webContent.videoUrl) {
                try {
                    const videoFileName = `video-${Date.now()}.mp4`;
                    const videoFilePath = `${mediaFolder}/${videoFileName}`;
                    const response = await requestUrl({
                        url: webContent.videoUrl,
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                        }
                    });
                    await this.app.vault.adapter.writeBinary(videoFilePath, response.arrayBuffer);
                    videoPath = `./media/${videoFileName}`;
                } catch (e) {
                    console.error('下载视频失败:', e);
                    videoPath = webContent.videoUrl;
                }
            }
        } else {
            imagePaths = images;
            if (isXHS && webContent.videoUrl) {
                videoPath = webContent.videoUrl;
            }
        }

        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const timeStr = now.toLocaleString();

        const sanitizeTag = (tag) => {
            if (!tag) return '';
            let clean = tag.trim();
            clean = clean.replace(/^#/, '');
            clean = clean.replace(/\[话题\]#?$/g, '');
            clean = clean.replace(/\[话题\]$/g, '');
            clean = clean.replace(/#$/g, '');
            clean = clean.replace(/[/\\?%*:|"<>]/g, '-');
            clean = clean.replace(/\s+/g, '');
            return clean;
        };
        
        let userTags = [];
        if (selectedTag) {
            const cleaned = sanitizeTag(selectedTag);
            if (cleaned) userTags.push(cleaned);
        }
        
        let contentTags = [];
        if (webContent.tags && webContent.tags.length > 0) {
            const cleanedTags = webContent.tags.map(t => sanitizeTag(t)).filter(t => t);
            contentTags = cleanedTags;
        }
        
        let aiTags = [];
        if (aiResult && aiResult.suggestedTags && aiResult.suggestedTags.length > 0) {
            const cleanedTags = aiResult.suggestedTags.map(t => sanitizeTag(t)).filter(t => t);
            aiTags = cleanedTags;
        }
        
        let allTags = [...new Set([...userTags, ...contentTags, ...aiTags])];

        let markdown = `---
标题: ${webContent.title}
链接: ${url}
日期: ${dateStr}
导入时间: ${timeStr}
笔记来源: ${webContent.source || '网页'}
`;

        const validUserTags = userTags.filter(t => t && t.trim().length > 0);
        if (validUserTags.length > 0) {
            markdown += `标签:\n${validUserTags.map(t => `  - ${t}`).join('\n')}\n`;
        }
        if (isXHS && webContent.isVideo) {
            markdown += `媒体类型: 视频\n`;
        }
        markdown += `---

# ${webContent.title}

`;

        if (aiResult && aiResult.summary) {
            markdown += `> 📋 **AI 摘要**\n> ${aiResult.summary}\n\n`;
        }

        if (isXHS && webContent.isVideo && videoPath) {
            markdown += `<video controls src="${videoPath}" width="100%"></video>\n\n`;
        } else if (imagePaths.length > 0) {
            markdown += `![Cover Image](${imagePaths[0]})\n\n`;
        }

        let content = webContent.content;
        if (isXHS) {
            content = content.replace(/#[^#\s]*(?:\s+#[^#\s]*)*\s*/g, '').trim();
        }
        markdown += `${content}\n\n`;

        if (userTags.length > 0) {
            markdown += `${userTags.map(t => `#${t}`).join(' ')}\n\n`;
        }
        
        if (contentTags.length > 0) {
            markdown += `\`\`\`\n${contentTags.map(t => `#${t}`).join(' ')}\n\`\`\`\n\n`;
        }

        if (imagePaths.length > 1) {
            markdown += `${imagePaths.slice(1).map(img => `![Image](${img})`).join('\n')}\n`;
        }

        if (aiResult && aiResult.relatedNotes && aiResult.relatedNotes.length > 0) {
            markdown += `\n## 🔗 相关笔记\n\n`;
            aiResult.relatedNotes.forEach(note => {
                markdown += `- [[${note.name}]] - ${note.reason}\n`;
            });
        }

        const sanitizedTitle = webContent.title.replace(/[/\\?%*:|"<>]/g, '-').trim().substring(0, 50) || '网页笔记';
        const folder = targetFolder || 'Web Import';
        const fileName = isXHS && webContent.isVideo ? `[V]${sanitizedTitle}` : sanitizedTitle;
        const filePath = `${folder}/${fileName}.md`;

        if (!(await this.app.vault.adapter.exists(folder))) {
            await this.app.vault.createFolder(folder);
        }

        const file = await this.app.vault.create(filePath, markdown);
        await this.app.workspace.getLeaf(true).openFile(file);
        
        if (aiResult && aiResult.relatedNotes && aiResult.relatedNotes.length > 0) {
            await this.insertBacklinksToRelatedNotes(file, aiResult.relatedNotes);
        }
        
        await this.autoLinkByTags(file, allTags);
        
        const successMsg = aiResult 
            ? `已导入笔记（消耗 ${aiResult._tokens?.total || 0} Tokens）` 
            : '已导入笔记';
        new Notice(successMsg, 3000);
        
        return file;
    }

    async insertBacklinksToRelatedNotes(newFile, relatedNotes) {
        const newNoteName = newFile.basename;
        
        for (const related of relatedNotes) {
            const existingFile = this.app.vault.getMarkdownFiles().find(f => f.basename === related.name);
            if (existingFile) {
                try {
                    let content = await this.app.vault.read(existingFile);
                    const link = `[[${newNoteName}]]`;
                    
                    if (!content.includes(link)) {
                        const linkText = `\n\n- ${link} - 相关：${related.reason}`;
                        content += linkText;
                        await this.app.vault.modify(existingFile, content);
                    }
                } catch (e) {
                    console.error('插入反向链接失败:', related.name, e);
                }
            }
        }
    }

    async autoLinkByTags(newFile, newTags) {
        if (!newTags || newTags.length === 0) return;
        
        const newNoteName = newFile.basename;
        const relatedFiles = [];
        
        for (const file of this.app.vault.getMarkdownFiles()) {
            if (file.basename === newNoteName) continue;
            
            const cache = this.app.metadataCache.getFileCache(file);
            if (cache && cache.tags) {
                const fileTags = cache.tags.map(t => t.tag.replace('#', ''));
                const sharedTags = newTags.filter(t => fileTags.includes(t));
                
                if (sharedTags.length > 0) {
                    relatedFiles.push({
                        file: file,
                        reason: `共享标签：${sharedTags.join('、')}`
                    });
                }
            }
        }
        
        for (const { file, reason } of relatedFiles) {
            try {
                let content = await this.app.vault.read(file);
                const link = `[[${newNoteName}]]`;
                
                if (!content.includes(link)) {
                    const linkText = `\n\n- ${link} - ${reason}`;
                    content += linkText;
                    await this.app.vault.modify(file, content);
                }
            } catch (e) {
                console.error('标签关联链接失败:', file.basename, e);
            }
        }
        
        if (relatedFiles.length > 0) {
            let newContent = await this.app.vault.read(newFile);
            const relatedSection = relatedFiles.map(r => `- [[${r.file.basename}]] - ${r.reason}`).join('\n');
            
            if (!newContent.includes('## 🔗 相关笔记')) {
                newContent += `\n\n## 🔗 相关笔记\n\n${relatedSection}`;
                await this.app.vault.modify(newFile, newContent);
            }
        }
    }

    // 通用的删除文件函数（带附件删除提示）
    async deleteFileWithAttachments(file) {
        if (!(file instanceof TFile)) return false;
        if (file.extension !== 'md') return this.trashFile(file);

        const trashNote = async () => {
            const deleted = await this.trashFile(file);
            if (deleted) new Notice('已将笔记移入回收站');
            return deleted;
        };
        if (!this.settings.enableDeleteAttachmentPrompt) return trashNote();

        const references = this.getReferencedPaths(new Set([file.path]));
        const attachments = references ? this.getAllAttachments(file).filter(
            attachment => !references.has(attachment.path) && !this.isCleanupExcluded(attachment.path)
        ) : [];
        if (!attachments.length) return trashNote();

        const names = attachments.slice(0, 5).map(attachment => attachment.name).join('\n');
        const more = attachments.length > 5 ? `\n... 还有 ${attachments.length - 5} 个文件` : '';
        const message = `发现 ${attachments.length} 个可一并清理的附件：\n\n${names}${more}\n\n删除项将移到笔记库的 .trash 文件夹。`;
        return new Promise(resolve => {
            new DeleteAttachmentModal(this.app, message, async () => {
                if (!await this.trashFile(file)) return resolve(false);
                try {
                    const deleted = await this.trashUnusedAttachments(attachments);
                    new Notice(`已移动笔记和 ${deleted} 个附件到回收站`);
                } catch (error) {
                    console.error('附件清理失败:', error);
                    new Notice('笔记已移入回收站，附件清理未完成');
                }
                resolve(true);
            }, async () => resolve(await trashNote()), () => resolve(false)).open();
        });
    }

    async trashFolderContents(folder) {
        const prefix = folder.path + '/';
        const notes = this.getNotesInFolder(folder);
        const references = this.getReferencedPaths(new Set(notes.map(note => note.path)));
        const children = this.app.vault.getFiles().filter(file => file.path.startsWith(prefix));
        if (children.some(file => file.extension !== 'md' && (!references || references.has(file.path)))) {
            new Notice('此文件夹包含仍被引用或尚未校验的附件。可选择只删除文件夹并保留文件。');
            return false;
        }
        const attachments = new Set(notes.flatMap(note => this.getAllAttachments(note))
            .filter(attachment => !attachment.path.startsWith(prefix)));
        if (!await this.trashFile(folder)) return false;
        const removed = await this.trashUnusedAttachments(attachments);
        new Notice(`文件夹已移入回收站，另清理 ${removed} 个未引用附件`);
        return true;
    }

    async trashFolderKeepingFiles(folder) {
        const prefix = folder.path + '/';
        const files = this.app.vault.getFiles().filter(file => file.path.startsWith(prefix));
        for (const file of files) {
            let path = file.name;
            for (let counter = 1; this.app.vault.getAbstractFileByPath(path); counter++) {
                const extension = file.extension ? '.' + file.extension : '';
                path = `${file.basename}_${counter}${extension}`;
            }
            await this.app.fileManager.renameFile(file, path);
        }
        // Check the adapter as the vault index may not show hidden files.
        const check = async directory => {
            const { files, folders } = await this.app.vault.adapter.list(directory.path);
            if (files.length) return false;
            for (const path of folders) {
                const subfolder = this.app.vault.getAbstractFileByPath(path);
                if (!(subfolder instanceof TFolder) || !await check(subfolder)) return false;
            }
            return true;
        };
        if (!await check(folder)) {
            new Notice('文件夹仍包含文件，已保留文件夹');
            return false;
        }
        if (!await this.trashFile(folder)) return false;
        new Notice(`文件夹已移入回收站，${files.length} 个文件已移到根目录`);
        return true;
    }

    async deleteFolderWithNotes(folder) {
        if (!(folder instanceof TFolder) || folder.isRoot()) return false;
        const run = async operation => {
            try {
                return await operation.call(this, folder);
            } catch (error) {
                console.error('文件夹删除未完成:', error);
                new Notice('文件夹删除未完成，请检查已移动的文件');
                return false;
            }
        };
        const notes = this.getNotesInFolder(folder);
        if (!folder.children.length || !this.settings.enableDeleteFolderPrompt) return run(this.trashFolderContents);

        const message = `此文件夹包含 ${notes.length} 篇笔记。\n\n“只删除文件夹”会将其中的文件移到库根目录。删除项将移到笔记库的 .trash 文件夹。`;
        return new Promise(resolve => {
            new DeleteFolderModal(this.app, message, notes.length,
                async () => resolve(await run(this.trashFolderContents)),
                async () => resolve(await run(this.trashFolderKeepingFiles)),
                () => resolve(false)).open();
        });
    }

    // ============ 文件清理（替代 file-cleaner-redux）============

    /** 打开文件清理面板 */
    runFileCleanup() {
        new FileCleanupModal(this.app, this).open();
    }

    /** 批量打标签 */
    batchAddTag(files) {
        if (!files || files.length === 0) {
            new Notice('请先选择笔记');
            return;
        }
        new BatchTagModal(this.app, this, files).open();
    }

    openDashboard() {
        new DashboardModal(this.app, this).open();
    }

    /** 预加载仪表盘数据（软件启动后后台收集，打开时无感） */
    _dashboardData = null;
    async preloadDashboardData() {
        try {
            const modal = new DashboardModal(this.app, this);
            this._dashboardData = await modal.collectData();
            console.log('[Laofan] 仪表盘数据预加载完成');
        } catch (e) {
            console.warn('[Laofan] 仪表盘预加载失败:', e);
        }
    }

    /** 仪表盘缓存（已弃用，实时收集） */
    _dashboardCache = null;
    _dashboardCacheTime = 0;

    searchNotesList(query) {
        const applySearch = (listView) => {
            const searchInput = listView.containerEl?.querySelector('.laofan-search-input');
            if (searchInput) {
                searchInput.value = query;
                searchInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
        };
        const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
        if (leaves.length > 0) {
            applySearch(leaves[0].view);
            this.app.workspace.revealLeaf(leaves[0]);
        } else {
            this.activateView().then(() => {
                setTimeout(() => {
                    const newLeaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                    if (newLeaves.length > 0) applySearch(newLeaves[0].view);
                }, 200);
            });
        }
    }

    // 查找包含指定文件的标签页
    findLeafWithFile(file) {
        const allLeaves = this.app.workspace.getLeavesOfType('markdown');
        for (const leaf of allLeaves) {
            const view = leaf.view;
            if (view && view.file && view.file.path === file.path) {
                return leaf;
            }
        }
        return null;
    }

    // ========== 文件列表多选方法 ==========

    // 切换文件列表中的文件选中状态
    toggleFileExplorerSelection(filePath) {
        if (this.fileExplorerSelectedFiles.has(filePath)) {
            this.fileExplorerSelectedFiles.delete(filePath);
        } else {
            this.fileExplorerSelectedFiles.add(filePath);
        }
    }

    // 刷新文件列表的选中 UI
    refreshFileExplorerSelectionUI() {
        const fileExplorer = document.querySelector('.nav-files-container');
        if (!fileExplorer) return;
        const navFiles = fileExplorer.querySelectorAll('.nav-file-title');
        navFiles.forEach(navFile => {
            const filePath = navFile.getAttribute('data-path');
            if (this.fileExplorerSelectedFiles.has(filePath)) {
                navFile.classList.add('laofan-file-explorer-selected');
            } else {
                navFile.classList.remove('laofan-file-explorer-selected');
            }
        });
    }

    // 文件列表范围选择
    rangeSelectFileExplorerFiles(fromPath, toPath) {
        const fileExplorer = document.querySelector('.nav-files-container');
        if (!fileExplorer) return;
        const navFiles = fileExplorer.querySelectorAll('.nav-file-title[data-path]');
        
        let fromIdx = -1, toIdx = -1;
        navFiles.forEach((navFile, i) => {
            if (navFile.getAttribute('data-path') === fromPath) fromIdx = i;
            if (navFile.getAttribute('data-path') === toPath) toIdx = i;
        });
        if (fromIdx === -1 || toIdx === -1) return;
        if (fromIdx > toIdx) [fromIdx, toIdx] = [toIdx, fromIdx];

        this.fileExplorerSelectedFiles.clear();
        for (let i = fromIdx; i <= toIdx; i++) {
            const fp = navFiles[i].getAttribute('data-path');
            if (fp) this.fileExplorerSelectedFiles.add(fp);
        }
    }

    // 文件列表批量移动
    batchMoveFileExplorerFiles(files) {
        new FolderPickerModal(this.app, async (targetPath) => {
            let movedCount = 0;
            for (const file of files) {
                if (targetPath === file.parent?.path || (targetPath === '' && file.parent?.path === '/')) {
                    continue;
                }
                const destPath = targetPath ? `${targetPath}/${file.name}` : file.name;
                let finalPath = destPath;
                let counter = 1;
                while (this.app.vault.getAbstractFileByPath(finalPath)) {
                    finalPath = targetPath
                        ? `${targetPath}/${file.basename}_${counter}.${file.extension}`
                        : `${file.basename}_${counter}.${file.extension}`;
                    counter++;
                }
                try {
                    await this.app.vault.rename(file, finalPath);
                    movedCount++;
                } catch (err) {
                    console.error('移动笔记失败:', file.path, err);
                }
            }
            new Notice(`已移动 ${movedCount} 篇笔记到 ${targetPath || '根目录'}`);
            this.fileExplorerSelectedFiles.clear();
            this.fileExplorerLastClickedFile = null;
        }).open();
    }

    // 智能打开文件（根据设置决定打开方式）
    async smartOpenFile(file, event = null) {
        if (!(file instanceof TFile) || file.extension !== 'md') {
            // 非 markdown 文件，使用默认行为
            return;
        }

        // 检查是否按了 Ctrl/Cmd 键
        const isModKey = event ? Keymap.isModEvent(event) : false;

        let targetLeaf;
        if (isModKey) {
            // Ctrl+点击：强制在新标签页打开
            targetLeaf = this.app.workspace.getLeaf(true);
        } else if (this.settings.alwaysFocusCurrentTab) {
            // 始终聚焦当前标签页：始终在同一个标签页打开
            // 获取当前活动的 markdown 标签页
            const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
            if (activeView && activeView.leaf) {
                targetLeaf = activeView.leaf;
            } else {
                // 没有活动标签页，使用当前活动标签页（如果不存在则创建新标签页）
                targetLeaf = this.app.workspace.getLeaf(false);
            }
        } else {
            // 关闭功能：每个笔记都在新标签页打开，但相同笔记只打开一个
            // 先检查文件是否已经在某个标签页打开
            const existingLeaf = this.findLeafWithFile(file);
            if (existingLeaf) {
                // 文件已经在某个标签页打开，切换到那个标签页
                targetLeaf = existingLeaf;
                // 激活该标签页
                this.app.workspace.setActiveLeaf(targetLeaf);
            } else {
                // 文件没有打开，创建新标签页
                targetLeaf = this.app.workspace.getLeaf(true);
            }
        }

        await targetLeaf.openFile(file);
    }

    async onload() {
        console.log('加载 laofan 插件');

        // 加载设置
        await this.loadSettings();

        // 注册视图
        this.registerView(VIEW_TYPE, (leaf) => new NotesListView(leaf, this));
        this.registerView(HTML_LIST_VIEW_TYPE, leaf => new HtmlListView(leaf, this));
        this.registerView(HTML_PREVIEW_VIEW_TYPE, leaf => new HtmlPreviewView(leaf));
        // Register only unclaimed extensions so HTML appears in the native file tree.
        const htmlExtensions = ['html', 'htm'].filter(extension =>
            !this.app.viewRegistry?.isExtensionRegistered?.(extension)
        );
        if (htmlExtensions.length) this.registerExtensions(htmlExtensions, HTML_PREVIEW_VIEW_TYPE);
        this.registerView(NOTE_INFO_VIEW_TYPE, (leaf) => new NoteInfoView(leaf, this));

        // 跟踪笔记查看次数（防抖写入，避免级联卡顿）
        this.registerEvent(this.app.workspace.on('file-open', (file) => {
            if (file && file instanceof TFile && file.extension === 'md') {
                this.viewCounts[file.path] = (this.viewCounts[file.path] || 0) + 1;
                // 记录查看时间戳（用于热度变化分析）
                if (!this.viewTimestamps[file.path]) this.viewTimestamps[file.path] = [];
                this.viewTimestamps[file.path].push(Date.now());
                // 只保留最近 30 天，避免无限膨胀
                const thirtyDaysAgo = Date.now() - 30 * 86400000;
                this.viewTimestamps[file.path] = this.viewTimestamps[file.path].filter(t => t > thirtyDaysAgo);
                // 初始化文件版本
                if (!this.fileVersions[file.path]) {
                    this.fileVersions[file.path] = 0.1;
                }
                // viewCounts 持久化到缓存文件（2秒防抖）
                clearTimeout(this._viewCountSaveTimer);
                this._viewCountSaveTimer = setTimeout(() => {
                    this._viewCountSaveTimer = null;
                    this.saveCache();
                }, 2000);
            }
        }));

        // 跟踪文件修改，版本号+0.1
        this.registerEvent(this.app.vault.on('modify', (file) => {
            if (file && file instanceof TFile && file.extension === 'md') {
                const v = this.fileVersions[file.path] || 0.1;
                this.fileVersions[file.path] = Math.round((v + 0.1) * 10) / 10;
                // 延迟保存，避免频繁写入
                clearTimeout(this._versionSaveTimer);
                this._versionSaveTimer = setTimeout(() => {
                    this.saveData({ ...this.settings, fileVersions: this.fileVersions });
                }, 2000);
            }
        }));

        // 跟踪文件重命名，维护 viewCounts + fileVersions + aiCache
        this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
            if (file instanceof TFile && file.extension === 'md') {
                if (this.viewCounts[oldPath]) {
                    this.viewCounts[file.path] = this.viewCounts[oldPath];
                    delete this.viewCounts[oldPath];
                }
                if (this.fileVersions[oldPath] !== undefined) {
                    this.fileVersions[file.path] = this.fileVersions[oldPath];
                    delete this.fileVersions[oldPath];
                }
                if (this.viewTimestamps[oldPath]) {
                    this.viewTimestamps[file.path] = this.viewTimestamps[oldPath];
                    delete this.viewTimestamps[oldPath];
                }
                if (this.aiCache[oldPath]) {
                    this.aiCache[file.path] = this.aiCache[oldPath];
                    delete this.aiCache[oldPath];
                }
                this.saveCache();
                this.saveData({ ...this.settings, fileVersions: this.fileVersions });
            }
        }));

        // 跟踪文件删除，清理 viewCounts + aiCache
        this.registerEvent(this.app.vault.on('delete', (file) => {
            if (file instanceof TFile && file.extension === 'md') {
                if (this.viewCounts[file.path]) delete this.viewCounts[file.path];
                if (this.fileVersions[file.path] !== undefined) delete this.fileVersions[file.path];
                if (this.aiCache[file.path]) delete this.aiCache[file.path];
                delete this.viewTimestamps[file.path];
                this.saveCache();
                this.saveSettings();
            }
        }));

        // 添加侧边栏图标
        if (this.settings.showRibbonIcon) {
            this.ribbonIconEl = this.addRibbonIcon('list', 'Laofan Notes List', (evt) => {
                this.showRibbonMenu(evt);
            });
            
            this.registerEvent(this.app.workspace.on('active-leaf-change', () => {
                this.updateMobileHeaderIcon();
            }));
        }

        // 状态栏：显示当前笔记查看次数，点击打开笔记详情
        this.statusBarEl = this.addStatusBarItem();
        this.statusBarEl.addClass('laofan-status-bar');
        this.statusBarEl.addEventListener('click', () => this.showCurrentNoteInfo());
        this.updateStatusBar();
        this.registerEvent(this.app.workspace.on('file-open', () => this.updateStatusBar()));
        this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.updateStatusBar()));

        // 添加命令：打开笔记列表
        this.addCommand({
            id: 'open-notes-list',
            name: '笔记列表',
            callback: () => {
                this.activateView();
            }
        });

        this.addCommand({
            id: 'open-html-list',
            name: 'HTML 列表',
            callback: () => this.activateView(HTML_LIST_VIEW_TYPE)
        });

        this.addCommand({
            id: 'copy-note-relative-path',
            name: '复制当前笔记或 HTML 路径',
            hotkeys: [
                { modifiers: ['Ctrl'], key: '`' },
                { modifiers: ['Ctrl'], key: '·' }
            ],
            checkCallback: (checking) => {
                const { workspace } = this.app;
                const focusedResult = (window.activeDocument || document).activeElement
                    ?.closest?.('.laofan-explorer-search-row[data-path]');
                const resultPath = focusedResult?.getAttribute('data-path');
                const resultFile = resultPath && this.app.vault.getAbstractFileByPath(resultPath);
                const htmlPath = resultFile
                    ? (/^html?$/i.test(resultFile.extension) ? resultFile.path : null)
                    : getActiveHtmlPreviewPath(workspace);
                const inHtmlList = workspace.activeLeaf?.getViewState().type === HTML_LIST_VIEW_TYPE;
                const note = resultFile || (!htmlPath && !inHtmlList ? workspace.getActiveFile() : null);
                if (!htmlPath && note?.extension !== 'md') return false;
                if (!checking) {
                    const path = htmlPath ? getAbsoluteVaultPath(this.app, htmlPath) : note.path;
                    if (!path) {
                        new Notice('当前设备无法获取 HTML 的绝对路径');
                        return true;
                    }
                    navigator.clipboard.writeText(path).then(
                        () => new Notice(htmlPath ? `已复制 HTML 绝对路径：${path}` : '已复制笔记路径'),
                        () => new Notice('无法写入剪贴板')
                    );
                }
                return true;
            }
        });

        // 添加命令：打开设置
        this.addCommand({
            id: 'open-settings',
            name: '打开设置',
            callback: () => {
                try {
                    this.app.setting.open();
                    this.app.setting.openTabById('laofan');
                } catch(e) {
                    // fallback: 打开通用设置
                    this.app.commands.executeCommandById('app:open-settings');
                }
            }
        });

        // 添加命令：创建笔记
        this.addCommand({
            id: 'create-new-note',
            name: '创建笔记',
            callback: async () => {
                const view = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0]?.view;
                if (view) {
                    await view.createNewNote();
                } else {
                    // 视图未打开时直接创建
                    const now = new Date();
                    const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
                    const baseName = `新笔记-${dateStr}`;
                    let fileName = `${baseName}.md`;
                    let counter = 1;
                    while (this.app.vault.getAbstractFileByPath(fileName)) {
                        fileName = `${baseName}-${counter}.md`;
                        counter++;
                    }
                    try {
                        await this.app.vault.create(fileName, '');
                        await this.app.workspace.openLinkText(fileName, '', false);
                    } catch(e) {
                        console.error('创建笔记失败:', e);
                    }
                }
            }
        });

        // 添加命令：查看笔记详情
        this.addCommand({
            id: 'show-current-note-info',
            name: '查看笔记详情',
            callback: () => {
                this.showCurrentNoteInfo();
            }
        });

        // 添加命令：切换调试面板
        this.addCommand({
            id: 'toggle-debug-panel',
            name: '切换调试面板',
            callback: () => {
                const view = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0]?.view;
                if (view) view.toggleDebugPanel();
            }
        });

        // 添加命令：提取视频笔记文章
        this.addCommand({
            id: 'import-from-url',
            name: '提取视频笔记文章',
            callback: () => {
                new WebImportModal(this.app, this).open();
            }
        });

        // 添加命令：抖音 - 提取视频（仅下载，不转写）
        this.addCommand({
            id: 'douyin-extract-video',
            name: '抖音 - 提取视频',
            callback: () => {
                const modal = new WebImportModal(this.app, this);
                modal.open();
                (async () => {
                    try {
                        const text = await navigator.clipboard.readText();
                        if (text) modal.textarea.value = text;
                    } catch (e) {}
                    setTimeout(() => {
                        if (modal.douyinVideoBtn) modal.douyinVideoBtn.click();
                    }, 150);
                })();
            }
        });

        // 添加命令：抖音 - 提取文案（含语音转写）
        this.addCommand({
            id: 'douyin-extract-text',
            name: '抖音 - 提取文案',
            callback: () => {
                const modal = new WebImportModal(this.app, this);
                modal.open();
                (async () => {
                    try {
                        const text = await navigator.clipboard.readText();
                        if (text) modal.textarea.value = text;
                    } catch (e) {}
                    setTimeout(() => {
                        if (modal.douyinTextBtn) modal.douyinTextBtn.click();
                    }, 150);
                })();
            }
        });

        // 添加命令：刷新元数据快照
        this.addCommand({
            id: 'refresh-metadata-snapshot',
            name: '刷新元数据快照',
            callback: () => this.refreshMetadataSnapshot()
        });

        // 添加命令：获取元数据快照
        this.addCommand({
            id: 'get-metadata-snapshot',
            name: '获取元数据快照',
            icon: 'file-spreadsheet',
            callback: () => this.refreshMetadataSnapshot()
        });

        // 添加命令：文件清理
        this.addCommand({
            id: 'file-cleanup',
            name: '文件清理（未引用附件 + 空文件夹）',
            callback: () => this.runFileCleanup()
        });

        this.addCommand({
            id: 'dashboard',
            name: '知识仪表盘',
            callback: () => this.openDashboard()
        });

        this.registerHtmlExplorerGestures();

        // 拦截文件列表的点击事件（支持 Ctrl/Shift 多选）
        this.app.workspace.onLayoutReady(() => {
            const plugin = this;
            const fileExplorer = document.querySelector('.nav-files-container');
            if (fileExplorer) {
                // ===== 点击处理（Ctrl/Shift 多选） =====
                const clickHandler = async (e) => {
                    const navFile = e.target.closest('.nav-file-title');
                    if (!navFile) return;

                    const filePath = navFile.getAttribute('data-path');
                    if (!filePath) return;

                    const file = plugin.app.vault.getAbstractFileByPath(filePath);
                    if (!(file instanceof TFile) || file.extension !== 'md') {
                        return; // 只处理 markdown 文件
                    }

                    const isCtrl = Keymap.isModEvent(e);
                    const isShift = e.shiftKey;

                    if (isCtrl) {
                        // Ctrl+点击：切换选中
                        e.preventDefault();
                        e.stopPropagation();
                        plugin.toggleFileExplorerSelection(filePath);
                        plugin.fileExplorerLastClickedFile = filePath;
                        plugin.refreshFileExplorerSelectionUI();
                        return;
                    }

                    if (isShift && plugin.fileExplorerLastClickedFile) {
                        // Shift+点击：范围选择
                        e.preventDefault();
                        e.stopPropagation();
                        plugin.rangeSelectFileExplorerFiles(plugin.fileExplorerLastClickedFile, filePath);
                        plugin.refreshFileExplorerSelectionUI();
                        return;
                    }

                    // 普通点击：清除选中，打开文件
                    plugin.fileExplorerSelectedFiles.clear();
                    plugin.fileExplorerLastClickedFile = filePath;
                    plugin.refreshFileExplorerSelectionUI();

                    // 确保读取最新的设置
                    const alwaysFocusCurrentTab = plugin.settings.alwaysFocusCurrentTab;

                    e.preventDefault();
                    e.stopPropagation();

                    let targetLeaf;
                    if (alwaysFocusCurrentTab) {
                        const activeView = plugin.app.workspace.getActiveViewOfType(MarkdownView);
                        if (activeView && activeView.leaf) {
                            targetLeaf = activeView.leaf;
                        } else {
                            targetLeaf = plugin.app.workspace.getLeaf(false);
                        }
                    } else {
                        const existingLeaf = plugin.findLeafWithFile(file);
                        if (existingLeaf) {
                            targetLeaf = existingLeaf;
                            plugin.app.workspace.setActiveLeaf(targetLeaf);
                        } else {
                            targetLeaf = plugin.app.workspace.getLeaf(true);
                        }
                    }

                    if (targetLeaf) {
                        await targetLeaf.openFile(file);
                    }
                };

                fileExplorer.addEventListener('click', clickHandler, true);
                this.fileExplorerClickHandler = clickHandler;
                this.fileExplorerElement = fileExplorer;

                // ===== 右键菜单（批量操作） =====
                const contextmenuHandler = (e) => {
                    const navFile = e.target.closest('.nav-file-title');
                    if (!navFile) return;

                    const filePath = navFile.getAttribute('data-path');
                    if (!filePath) return;

                    // 确保右键的项在选中集合中
                    if (!plugin.fileExplorerSelectedFiles.has(filePath)) {
                        plugin.fileExplorerSelectedFiles.clear();
                        plugin.fileExplorerSelectedFiles.add(filePath);
                        plugin.fileExplorerLastClickedFile = filePath;
                        plugin.refreshFileExplorerSelectionUI();
                    }

                    // 延迟拦截菜单（菜单在 contextmenu 之后才创建）
                    setTimeout(() => {
                        const menus = document.querySelectorAll('.menu');
                        menus.forEach(menu => {
                            if (menu.dataset.laofanIntercepted === 'true') return;
                            menu.dataset.laofanIntercepted = 'true';

                            const selectedCount = plugin.fileExplorerSelectedFiles.size;
                            if (selectedCount <= 1) return; // 单条不处理，走默认逻辑

                            // 在菜单末尾添加批量操作项
                            const separator = menu.createDiv('menu-separator');
                            
                            const batchMoveItem = menu.createDiv('menu-item');
                            batchMoveItem.setText(`移动选中的 ${selectedCount} 篇笔记到...`);
                            batchMoveItem.addEventListener('click', () => {
                                const selectedPaths = Array.from(plugin.fileExplorerSelectedFiles);
                                const files = selectedPaths
                                    .map(p => plugin.app.vault.getAbstractFileByPath(p))
                                    .filter(f => f instanceof TFile);
                                plugin.batchMoveFileExplorerFiles(files);
                            });
                            
                            const batchDeleteItem = menu.createDiv('menu-item');
                            batchDeleteItem.setText(`删除选中的 ${selectedCount} 篇笔记`);
                            batchDeleteItem.addEventListener('click', async () => {
                                const selectedPaths = Array.from(plugin.fileExplorerSelectedFiles);
                                const files = selectedPaths
                                    .map(p => plugin.app.vault.getAbstractFileByPath(p))
                                    .filter(f => f instanceof TFile);

                                new BatchDeleteModal(
                                    plugin.app,
                                    selectedCount,
                                    async () => {
                                        let deletedCount = 0;
                                        for (const f of files) {
                                            try {
                                                await plugin.deleteFileWithAttachments(f);
                                                deletedCount++;
                                            } catch (err) { console.error('删除失败:', f.path, err); }
                                        }
                                        new Notice(`已删除 ${deletedCount} 篇笔记`);
                                        plugin.fileExplorerSelectedFiles.clear();
                                        plugin.fileExplorerLastClickedFile = null;
                                    }
                                ).open();
                            });

                            const batchTagItem = menu.createDiv('menu-item');
                            batchTagItem.setText(`🏷️ 批量打标签（${selectedCount} 篇）`);
                            batchTagItem.addEventListener('click', () => {
                                const selectedPaths = Array.from(plugin.fileExplorerSelectedFiles);
                                const files = selectedPaths
                                    .map(p => plugin.app.vault.getAbstractFileByPath(p))
                                    .filter(f => f instanceof TFile && f.extension === 'md');
                                plugin.batchAddTag(files);
                            });
                        });
                    }, 10);
                };

                fileExplorer.addEventListener('contextmenu', contextmenuHandler, true);
                this.fileExplorerContextmenuHandler = contextmenuHandler;

                // ===== Escape 清除选中 =====
                const keydownHandler = (e) => {
                    if (e.key === 'Escape' && plugin.fileExplorerSelectedFiles.size > 0) {
                        plugin.fileExplorerSelectedFiles.clear();
                        plugin.fileExplorerLastClickedFile = null;
                        plugin.refreshFileExplorerSelectionUI();
                    }
                };
                document.addEventListener('keydown', keydownHandler);
                this.fileExplorerKeydownHandler = keydownHandler;
            }

        });

        // 启动时自动检查并刷新元数据快照（如过期）
        this.checkMetadataRefresh();

        // 文件夹计数：在文件资源管理器中显示笔记数量
        if (this.settings.enableFolderCount) {
            this.app.workspace.onLayoutReady(() => this.registerFolderNoteCounts());
        }

        // AI 生成标识：frontmatter ai: true → 文件树徽章
        this.app.workspace.onLayoutReady(() => this.registerAiBadges());
        this.addCommand({
            id: 'toggle-ai-generated',
            name: '标记 / 取消当前笔记的 AI 生成标识',
            checkCallback: (checking) => {
                const activeFile = this.app.workspace.getActiveFile();
                if (!activeFile || activeFile.extension !== 'md') return false;
                if (!checking) void this.toggleAiMark(activeFile);
                return true;
            }
        });
        this.addCommand({
            id: 'batch-mark-ai-generated',
            name: '批量标记疑似 AI 生成的笔记（frontmatter 启发式）',
            callback: () => { void this.batchMarkAiGenerated(); }
        });

        this.app.workspace.onLayoutReady(() => {
            const refresh = () => {
                clearTimeout(this._explorerStatsTimer);
                this._explorerStatsTimer = setTimeout(() => this.updateExplorerFooter(), 200);
            };
            this.registerEvent(this.app.workspace.on('layout-change', refresh));
            this.registerEvent(this.app.workspace.on('active-leaf-change', leaf => {
                if (leaf?.getViewState().type === 'file-explorer') refresh();
            }));
            this.registerEvent(this.app.workspace.on('file-open', file => {
                for (const search of this._explorerSearches?.values() ?? []) search.syncSelection(file);
            }));
            this.registerEvent(this.app.vault.on('create', refresh));
            this.registerEvent(this.app.vault.on('delete', refresh));
            this.registerEvent(this.app.vault.on('rename', refresh));
            this.registerEvent(this.app.vault.on('modify', refresh));
            refresh();
        });

        // 注册文件菜单事件，拦截删除操作
        this.registerEvent(
            this.app.workspace.on('file-menu', (menu, file, source, leaf) => {
                if (file instanceof TFolder && (source === 'file-explorer-context-menu' || source === 'file-explorer')) {
                    menu.addItem(item => item.setTitle('在此目录搜索')
                        .setIcon('search').onClick(async () => {
                            const explorer = leaf || this.app.workspace.getLeavesOfType('file-explorer')[0];
                            if (!explorer) return;
                            await this.app.workspace.revealLeaf(explorer);
                            this.updateExplorerFooter();
                            const nav = explorer.view?.containerEl?.querySelector('.nav-files-container');
                            this._explorerSearches?.get(nav)?.setFolder(file.path);
                        }));
                }
                // 处理 markdown 文件
                if (file instanceof TFile && file.extension === 'md') {
                    menu.addItem((item) => {
                        const aiMarked = this.isAiGeneratedFile(file);
                        item.setTitle(aiMarked ? '取消 AI 生成标识' : '标记为 AI 生成')
                            .setIcon('sparkles')
                            .onClick(() => { void this.toggleAiMark(file); });
                    });
                    // 在菜单显示后，通过DOM操作拦截删除菜单项的点击
                    const checkAndIntercept = () => {
                        const menuEl = menu.dom;
                        if (!menuEl) {
                            setTimeout(checkAndIntercept, 10);
                            return;
                        }
                        
                        const menuItems = menuEl.querySelectorAll('.menu-item');
                        menuItems.forEach((menuItemEl) => {
                            // 检查是否已经处理过（避免重复绑定）
                            if (menuItemEl.dataset.laofanIntercepted === 'true') {
                                return;
                            }
                            
                            const titleEl = menuItemEl.querySelector('.menu-item-title');
                            const title = titleEl?.textContent?.trim();
                            
                            // 检查是否是删除菜单项
                            if (title === 'Delete' || title === '删除') {
                                // 标记为已处理
                                menuItemEl.dataset.laofanIntercepted = 'true';
                                
                                // 添加新的点击事件（在捕获阶段拦截）
                                menuItemEl.addEventListener('click', async (e) => {
                                    e.stopImmediatePropagation(); // 阻止其他事件监听器
                                    e.preventDefault();
                                    
                                    // 执行我们的删除逻辑
                                    await this.deleteFileWithAttachments(file);
                                    
                                    // 关闭菜单
                                    menu.hide();
                                }, true); // 使用捕获阶段以确保优先执行
                            }
                        });
                    };
                    
                    // 使用 requestAnimationFrame 确保DOM已渲染
                    requestAnimationFrame(() => {
                        checkAndIntercept();
                        // 如果第一次没找到，再尝试一次（菜单项可能延迟添加）
                        setTimeout(checkAndIntercept, 50);
                    });
                }
                // 处理文件夹
                else if (file instanceof TFolder) {
                    // 在菜单显示后，通过DOM操作拦截删除菜单项的点击
                    const checkAndIntercept = () => {
                        const menuEl = menu.dom;
                        if (!menuEl) {
                            setTimeout(checkAndIntercept, 10);
                            return;
                        }
                        
                        const menuItems = menuEl.querySelectorAll('.menu-item');
                        menuItems.forEach((menuItemEl) => {
                            // 检查是否已经处理过（避免重复绑定）
                            if (menuItemEl.dataset.laofanFolderIntercepted === 'true') {
                                return;
                            }
                            
                            const titleEl = menuItemEl.querySelector('.menu-item-title');
                            const title = titleEl?.textContent?.trim();
                            
                            // 检查是否是删除菜单项
                            if (title === 'Delete' || title === '删除') {
                                // 标记为已处理
                                menuItemEl.dataset.laofanFolderIntercepted = 'true';
                                
                                // 添加新的点击事件（在捕获阶段拦截）
                                menuItemEl.addEventListener('click', async (e) => {
                                    e.stopImmediatePropagation(); // 阻止其他事件监听器
                                    e.preventDefault();
                                    
                                    // 执行我们的删除文件夹逻辑
                                    await this.deleteFolderWithNotes(file);
                                    
                                    // 关闭菜单
                                    menu.hide();
                                }, true); // 使用捕获阶段以确保优先执行
                            }
                        });
                    };
                    
                    // 使用 requestAnimationFrame 确保DOM已渲染
                    requestAnimationFrame(() => {
                        checkAndIntercept();
                        // 如果第一次没找到，再尝试一次（菜单项可能延迟添加）
                        setTimeout(checkAndIntercept, 50);
                    });
                }

                // 在所有文件/文件夹右键菜单底部添加"文件清理"选项
                if (this.settings.enableCleanup) {
                    menu.addItem((item) => {
                        item.setTitle('🧹 文件清理')
                            .setIcon('trash-2')
                            .onClick(() => {
                                this.runFileCleanup();
                            });
                    });
                }
            })
        );

        // 添加设置标签页
        this.addSettingTab(new LaofanPluginSettingTab(this.app, this));

        // 初始化标签计数缓存（延迟 3s，避免与 Dataview 索引竞争）
        setTimeout(() => this.refreshTagCounts(), 3000);
        // 文件变动时更新标签缓存 + 清除仪表盘缓存
        const clearDashboardCache = () => { this._dashboardData = null; };
        this.registerEvent(this.app.vault.on('modify', () => {
            clearTimeout(this._tagCountTimer);
            this._tagCountTimer = setTimeout(() => this.refreshTagCounts(), 1000);
            clearDashboardCache();
        }));
        this.registerEvent(this.app.vault.on('create', () => {
            clearTimeout(this._tagCountTimer);
            this._tagCountTimer = setTimeout(() => this.refreshTagCounts(), 1000);
            clearDashboardCache();
        }));
        this.registerEvent(this.app.vault.on('delete', () => {
            clearTimeout(this._tagCountTimer);
            this._tagCountTimer = setTimeout(() => this.refreshTagCounts(), 1000);
            clearDashboardCache();
        }));

        // 如果左侧边栏没有打开，自动打开
        this.registerEvent(
            this.app.workspace.on('layout-ready', () => {
                const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                if (leaves.length === 0) {
                    this.activateView();
                }
            })
        );

        // 预加载仪表盘数据（启动后延迟收集，首次打开即无感）
        setTimeout(() => this.preloadDashboardData(), 2000);
    }

    showRibbonMenu(evt) {
        const menu = new Menu(this.app);
        menu.addItem((item) =>
            item.setTitle('创建笔记').setIcon('file-plus').onClick(() => {
                this.app.commands.executeCommandById('laofan:create-new-note');
            })
        );
        menu.addItem((item) =>
            item.setTitle('笔记列表').setIcon('list').onClick(() => {
                this.activateView();
            })
        );
        menu.addItem((item) =>
            item.setTitle('HTML 列表').setIcon('code').onClick(() => this.activateView(HTML_LIST_VIEW_TYPE))
        );
        menu.addItem((item) =>
            item.setTitle('查看笔记详情').setIcon('file-text').onClick(() => {
                this.showCurrentNoteInfo();
            })
        );
        menu.addItem((item) =>
            item.setTitle('提取网页内容').setIcon('download').onClick(() => {
                new WebImportModal(this.app, this).open();
            })
        );
        if (this.settings.enableCleanup) {
            menu.addItem((item) =>
                item.setTitle('文件清理').setIcon('trash-2').onClick(() => {
                    this.runFileCleanup();
                })
            );
        }
        menu.addItem((item) =>
            item.setTitle('📊 知识仪表盘').setIcon('bar-chart').onClick(() => {
                this.openDashboard();
            })
        );
        menu.addItem((item) =>
            item.setTitle('获取元数据快照').setIcon('file-spreadsheet').onClick(() => {
                this.refreshMetadataSnapshot();
            })
        );
        menu.addItem((item) =>
            item.setTitle('打开设置').setIcon('settings').onClick(() => {
                try {
                    this.app.setting.open();
                    this.app.setting.openTabById('laofan');
                } catch(e) {
                    this.app.commands.executeCommandById('app:open-settings');
                }
            })
        );
        menu.addItem((item) =>
            item.setTitle('切换调试面板').setIcon('bug').onClick(() => {
                const view = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0]?.view;
                if (view) view.toggleDebugPanel();
            })
        );
        menu.showAtMouseEvent(evt);
    }

    updateMobileHeaderIcon() {
        if (!this.app.isMobile) return;
        
        this.app.workspace.iterateRootLeaves((leaf) => {
            if (!leaf.view || !leaf.view.containerEl) return;
            
            const containerEl = leaf.view.containerEl;
            let viewActions = containerEl.querySelector('.view-actions');
            if (!viewActions) {
                const content = containerEl.closest('.workspace-leaf-content');
                if (content) {
                    viewActions = content.querySelector('.view-actions');
                }
            }
            if (!viewActions) return;
            
            let btn = viewActions.querySelector('.laofan-mobile-header-action');
            if (!btn) {
                btn = viewActions.createEl('button', {
                    cls: 'clickable-icon view-action laofan-mobile-header-action',
                    attr: { 'aria-label': 'Laofan Notes List' }
                });
                viewActions.prepend(btn);
                
                btn.addEventListener('click', (evt) => {
                    this.showRibbonMenu(evt);
                });
            }
            
            setIcon(btn, 'list');
        });
    }

    cleanupMobileHeaderIcons() {
        const doc = window.activeDocument || document;
        doc.querySelectorAll('.laofan-mobile-header-action').forEach(el => el.remove());
    }

    updateStatusBar() {
        if (!this.statusBarEl) return;
        const file = this.app.workspace.getActiveFile();
        if (file && file.extension === 'md') {
            const count = this.viewCounts[file.path] || 0;
            this.statusBarEl.textContent = `👁 ${count}`;
            this.statusBarEl.title = `${file.basename} 已查看 ${count} 次`;
        } else {
            this.statusBarEl.textContent = '';
        }
    }

    async activateView(viewType = VIEW_TYPE) {
        const { workspace } = this.app;
        let leaf = workspace.getLeavesOfType(viewType)[0];
        
        if (!leaf) {
            // 没有已打开的视图，创建新的
            leaf = workspace.getLeftLeaf(false);
            if (!leaf) {
                leaf = workspace.getLeaf('tab');
            }
            if (leaf) {
                await leaf.setViewState({ type: viewType, active: true });
            }
        }
        
        if (leaf) {
            // 展开折叠的左侧边栏
            const leftSplit = workspace.leftSplit;
            if (leftSplit && leftSplit.collapsed) {
                leftSplit.expand();
            }
            workspace.revealLeaf(leaf);
        }
    }

    updateRibbonIcon(show) {
        if (show && !this.ribbonIconEl) {
            this.ribbonIconEl = this.addRibbonIcon('list', 'Laofan Notes List', (evt) => {
                this.showRibbonMenu(evt);
            });
            this.registerEvent(this.app.workspace.on('active-leaf-change', () => {
                this.updateMobileHeaderIcon();
            }));
            this.updateMobileHeaderIcon();
        } else if (!show && this.ribbonIconEl) {
            this.ribbonIconEl.remove();
            this.ribbonIconEl = null;
            this.cleanupMobileHeaderIcons();
        }
    }

    _formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
        return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    }

    getVaultStorageStats() {
        const notes = this.app.vault.getMarkdownFiles();
        const paths = new Set(notes.map(file => file.path));
        let notesSize = 0;
        let attachSize = 0;
        let attachmentCount = 0;
        for (const file of notes) notesSize += file.stat?.size ?? 0;
        for (const file of this.app.vault.getFiles()) {
            if (paths.has(file.path) || file.path.startsWith('.')) continue;
            attachmentCount++;
            attachSize += file.stat?.size ?? 0;
        }
        return { noteCount: notes.length, notesSize, attachSize, attachmentCount };
    }

    showStorageDetail(anchor) {
        if (this._storageAnchor === anchor) {
            this._closeStorageDetail?.();
            return;
        }
        this._closeStorageDetail?.();

        const doc = anchor.ownerDocument;
        const win = doc.defaultView;
        const { noteCount, notesSize, attachSize, attachmentCount } = this.getVaultStorageStats();
        const totalSize = notesSize + attachSize;
        const notesPercent = totalSize ? Math.round(notesSize / totalSize * 100) : 0;
        const attachPercent = totalSize ? 100 - notesPercent : 0;
        const formatSize = bytes => this._formatFileSize(bytes);
        const popup = doc.createElement('div');
        popup.className = 'laofan-storage-detail';
        popup.innerHTML = `
            <div class="laofan-storage-title">📊 Obsidian存储详情</div>
            <div class="laofan-storage-bar">
                <div class="laofan-storage-bar-notes" style="width:${notesPercent}%"></div>
                <div class="laofan-storage-bar-attach" style="width:${attachPercent}%"></div>
            </div>
            <div class="laofan-storage-row">
                <span class="laofan-storage-dot laofan-storage-dot-notes"></span>
                <span>笔记 ${noteCount} 篇</span>
                <span class="laofan-storage-size">${formatSize(notesSize)}</span>
                <span class="laofan-storage-pct">${notesPercent}%</span>
            </div>
            <div class="laofan-storage-row">
                <span class="laofan-storage-dot laofan-storage-dot-attach"></span>
                <span>附件 ${attachmentCount} 个</span>
                <span class="laofan-storage-size">${formatSize(attachSize)}</span>
                <span class="laofan-storage-pct">${attachPercent}%</span>
            </div>
            <div class="laofan-storage-total">合计: ${formatSize(totalSize)}</div>
        `;
        

        const rect = anchor.getBoundingClientRect();
        popup.style.position = 'fixed';
        popup.style.bottom = `${win.innerHeight - rect.top + 6}px`;
        doc.body.appendChild(popup);
        popup.style.left = `${Math.max(6, Math.min(rect.left, win.innerWidth - popup.offsetWidth - 6))}px`;

        const onPointer = event => {
            if (!popup.contains(event.target) && !anchor.contains(event.target)) close();
        };
        const onKey = event => { if (event.key === 'Escape') close(); };
        const close = () => {
            popup.remove();
            doc.removeEventListener('pointerdown', onPointer, true);
            doc.removeEventListener('keydown', onKey);
            this._storageAnchor = null;
            this._closeStorageDetail = null;
        };
        this._storageAnchor = anchor;
        this._closeStorageDetail = close;
        doc.addEventListener('pointerdown', onPointer, true);
        doc.addEventListener('keydown', onKey);
    }

    mountExplorerSearch(nav, leaf) {
        const doc = nav.ownerDocument;
        const bar = doc.createElement('div');
        bar.className = 'laofan-explorer-search-bar';
        const placeBar = () => {
            const header = !Platform.isMobile
                ? leaf.view?.containerEl?.querySelector('.nav-header')
                : null;
            if (header) {
                if (bar.parentElement !== header || header.lastElementChild !== bar) header.appendChild(bar);
            } else if (bar.nextElementSibling !== nav) {
                nav.before(bar);
            }
        };
        placeBar();
        const input = bar.createEl('input', {
            type: 'search',
            attr: { placeholder: '搜索笔记或目录', 'aria-label': '搜索笔记或目录' }
        });
        const scope = bar.createEl('button', { attr: { type: 'button' } });
        scope.hidden = true;
        const clear = bar.createEl('button', { text: '×', attr: { type: 'button', 'aria-label': '清空目录搜索' } });
        const results = doc.createElement('div');
        results.className = 'laofan-explorer-search-results';
        results.hidden = true;
        nav.after(results);
        let folder = '';
        let limit = 80;
        let treeMode = false;
        const rows = new Map();
        let selectedRow;
        const syncSelection = (file = this.app.workspace.getActiveFile()) => {
            const row = rows.get(file?.path);
            if (row === selectedRow) return;
            selectedRow?.removeAttribute('aria-current');
            row?.setAttribute('aria-current', 'true');
            selectedRow = row;
        };

        const render = () => {
            const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
            const searching = Boolean(folder || terms.length);
            nav.classList.toggle('laofan-explorer-search-hidden', searching);
            results.hidden = !searching;
            clear.hidden = !searching;
            rows.clear();
            selectedRow = undefined;
            if (!searching) return;
            const includeHtml = this.settings.explorerSearchIncludeHtml === true;
            const vault = this.app.vault;
            const candidates = includeHtml
                ? vault.getFiles().filter(file => /^(md|html?)$/i.test(file.extension))
                : vault.getMarkdownFiles();
            const files = candidates.filter(file =>
                (!folder || file.path.startsWith(folder + '/')) &&
                terms.every(term => file.path.toLowerCase().includes(term))
            ).sort((a, b) => b.stat.mtime - a.stat.mtime || a.path.localeCompare(b.path));
            results.empty();
            const heading = results.createDiv('laofan-explorer-search-heading');
            const htmlCount = includeHtml ? files.filter(file => /^html?$/i.test(file.extension)).length : 0;
            const summary = files.length
                ? `${files.length - htmlCount} 篇笔记${includeHtml ? ` · ${htmlCount} 个 HTML` : ''}`
                : '没有匹配的文件';
            heading.createSpan({ cls: 'laofan-explorer-search-summary', text: summary });
            const actions = heading.createDiv('laofan-explorer-search-actions');
            const htmlToggle = actions.createEl('button', {
                cls: 'laofan-explorer-search-html-toggle',
                text: 'HTML',
                attr: { type: 'button', title: '在搜索结果中包含 HTML', 'aria-pressed': String(includeHtml) }
            });
            htmlToggle.addEventListener('click', () => {
                this.settings.explorerSearchIncludeHtml = !includeHtml;
                limit = 80;
                render();
                results.querySelector('.laofan-explorer-search-html-toggle')?.focus();
                for (const [container, search] of this._explorerSearches ?? []) {
                    if (container !== nav) search.refresh();
                }
                void this.saveSettings().catch(error => {
                    console.error('HTML 搜索设置保存失败:', error);
                    new Notice('无法保存 HTML 搜索开关');
                });
            });
            const viewLabel = treeMode ? '切换到平铺列表' : '切换到目录树';
            const toggle = actions.createEl('button', {
                cls: 'clickable-icon laofan-explorer-search-locate',
                attr: { type: 'button', title: viewLabel, 'aria-label': viewLabel, 'aria-pressed': String(treeMode) }
            });
            setIcon(toggle, treeMode ? 'list' : 'folder-tree');
            toggle.addEventListener('click', () => {
                treeMode = !treeMode;
                render();
                results.querySelector('.laofan-explorer-search-heading .laofan-explorer-search-locate')?.focus();
            });
            const folders = new Map();
            const getFolder = path => {
                if (!path || path === '/') return results;
                if (folders.has(path)) return folders.get(path);
                const slash = path.lastIndexOf('/');
                const parent = getFolder(slash < 0 ? '' : path.slice(0, slash));
                const branch = parent.createEl('details', { cls: 'laofan-explorer-search-folder', attr: { open: '' } });
                branch.createEl('summary', { text: path.slice(slash + 1), attr: { title: path } });
                folders.set(path, branch);
                return branch;
            };
            for (const file of files.slice(0, limit)) {
                const parent = treeMode ? getFolder(file.parent?.path) : results;
                const row = parent.createDiv({ cls: 'laofan-explorer-search-row', attr: { 'data-path': file.path } });
                const open = row.createEl('button', { cls: 'laofan-explorer-search-file', attr: { type: 'button', title: file.path } });
                rows.set(file.path, open);
                open.createSpan({ text: /^html?$/i.test(file.extension) ? file.name : file.basename });
                if (!treeMode) {
                    open.createSpan({ cls: 'laofan-explorer-search-path', text: file.parent?.path === '/' ? '库根目录' : file.parent?.path });
                }
                row.addEventListener('contextmenu', event => {
                    if (this.app.vault.getAbstractFileByPath(file.path) !== file) return render();
                    event.preventDefault();
                    event.stopPropagation();
                    open.focus({ preventScroll: true });
                    const menu = new Menu(this.app);
                    addVaultCopyPathMenu(this.app, menu, file);
                    menu.addItem(item => item.setTitle('移动到…').setIcon('folder-input')
                        .onClick(() => this.promptMoveVaultFile(file)));
                    menu.addSeparator();
                    menu.addItem(item => item.setTitle('删除').setIcon('trash-2')
                        .onClick(() => this.confirmTrashVaultFile(file)));
                    menu.showAtMouseEvent(event);
                });
                open.addEventListener('click', () => {
                    if (this.app.vault.getAbstractFileByPath(file.path) !== file) return render();
                    void this.app.workspace.getLeaf(false).openFile(file, { active: true });
                });
                const locate = row.createEl('button', {
                    cls: 'clickable-icon laofan-explorer-search-locate',
                    attr: { type: 'button', title: '在文件树中定位', 'aria-label': '在文件树中定位' }
                });
                setIcon(locate, 'locate-fixed');
                locate.addEventListener('click', async () => {
                    if (this.app.vault.getAbstractFileByPath(file.path) !== file) return render();
                    const explorer = leaf.view;
                    if (typeof explorer?.revealInFolder !== 'function') {
                        new Notice('当前文件列表无法定位');
                        return;
                    }
                    reset();
                    await this.app.workspace.revealLeaf(leaf);
                    await explorer.revealInFolder(file);
                });
            }
            if (files.length > limit) {
                const more = results.createEl('button', { text: '显示更多', attr: { type: 'button' } });
                more.addEventListener('click', () => { limit += 80; render(); });
            }
            syncSelection();
        };

        const setFolder = (path, focus = true) => {
            folder = path === '/' ? '' : path;
            scope.hidden = !folder;
            scope.setText(folder.split('/').pop() || '');
            scope.title = folder;
            limit = 80;
            render();
            if (focus) input.focus();
        };
        const reset = () => {
            input.value = '';
            setFolder('', false);
            results.empty();
        };
        input.addEventListener('input', () => { limit = 80; render(); });
        input.addEventListener('keydown', event => {
            if (event.key === 'Escape' && (folder || input.value)) {
                event.preventDefault();
                reset();
            }
        });
        scope.addEventListener('click', () => new FolderPickerModal(this.app, setFolder, {
            placeholder: '选择搜索目录…', rootLabel: '全库'
        }).open());
        clear.addEventListener('click', reset);
        render();
        return {
            setFolder,
            syncSelection,
            refresh() {
                placeBar();
                render();
            },
            remove() {
                bar.remove();
                results.remove();
                nav.classList.remove('laofan-explorer-search-hidden');
            }
        };
    }

    updateExplorerFooter() {
        const { workspace, vault } = this.app;
        const navContainers = new Map(workspace.getLeavesOfType('file-explorer')
            .map(leaf => [leaf.view?.containerEl?.querySelector('.nav-files-container'), leaf])
            .filter(([container]) => container?.parentElement));
        this._explorerSearches ??= new Map();
        for (const [nav, search] of this._explorerSearches) {
            if (navContainers.has(nav)) continue;
            search.remove();
            this._explorerSearches.delete(nav);
        }
        if (!navContainers.size) return;

        const { noteCount: notes, notesSize, attachSize, attachmentCount } = this.getVaultStorageStats();
        const size = notesSize + attachSize;
        let folders = 0;
        const pending = [vault.getRoot()];
        while (pending.length) {
            for (const child of pending.pop().children) {
                if (child instanceof TFolder) {
                    folders++;
                    pending.push(child);
                }
            }
        }
        const statsText = `共 ${notes} 篇笔记 · ${folders} 个目录 · 附件 ${attachmentCount} 个 · 总容量: ${this._formatFileSize(size)}`;
        const rootPath = getAbsoluteVaultPath(this.app, '') || vault.getName();
        const pathText = `库路径：${rootPath}`;
        for (const [nav, leaf] of navContainers) {
            const search = this._explorerSearches.get(nav);
            if (search) search.refresh();
            else this._explorerSearches.set(nav, this.mountExplorerSearch(nav, leaf));
            const parent = nav.parentElement;
            let footer = parent.querySelector(':scope > .laofan-explorer-stats');
            if (!footer) {
                footer = parent.createDiv({
                    cls: 'laofan-explorer-stats laofan-notes-count',
                    attr: { role: 'button', tabindex: '0', 'aria-label': '查看 Obsidian 存储详情' }
                });
                const anchor = footer;
                anchor.addEventListener('click', () => this.showStorageDetail(anchor));
                anchor.addEventListener('keydown', event => {
                    if (event.key !== 'Enter' && event.key !== ' ') return;
                    event.preventDefault();
                    this.showStorageDetail(anchor);
                });
            }
            footer.setText(statsText);
            footer.title = statsText + '\n' + pathText;
        }
    }

    async showCurrentNoteInfo() {
        try {
            const { workspace } = this.app;
            // 查找是否已有笔记详情视图
            let leaf = workspace.getLeavesOfType(NOTE_INFO_VIEW_TYPE)[0];
            if (!leaf) {
                // 在右侧边栏创建新视图
                leaf = workspace.getRightLeaf(false);
                if (leaf) {
                    await leaf.setViewState({ type: NOTE_INFO_VIEW_TYPE, active: true });
                }
            }
            if (leaf) {
                workspace.revealLeaf(leaf);
                // 更新内容
                const activeFile = workspace.getActiveFile();
                if (activeFile && leaf.view && leaf.view.updateForFile) {
                    await leaf.view.updateForFile(activeFile);
                }
            }
        } catch(e) {
            console.error('showCurrentNoteInfo error:', e);
            new Notice('查看笔记信息失败: ' + e.message);
        }
    }

    onunload() {
        console.log('卸载 laofan 插件');
        
        // 清理文件资源管理器头部统计
        this._closeStorageDetail?.();
        for (const search of this._explorerSearches?.values() ?? []) search.remove();
        this._explorerSearches?.clear();
        document.querySelectorAll('.laofan-explorer-stats').forEach(el => el.remove());

        // 移除文件列表的点击事件监听
        if (this.fileExplorerClickHandler && this.fileExplorerElement) {
            this.fileExplorerElement.removeEventListener('click', this.fileExplorerClickHandler, true);
        }
        // 移除文件列表右键事件监听
        if (this.fileExplorerContextmenuHandler && this.fileExplorerElement) {
            this.fileExplorerElement.removeEventListener('contextmenu', this.fileExplorerContextmenuHandler, true);
        }
        // 移除键盘事件监听
        if (this.fileExplorerKeydownHandler) {
            document.removeEventListener('keydown', this.fileExplorerKeydownHandler);
        }
        // 清除多选状态
        this.fileExplorerSelectedFiles.clear();
        this.fileExplorerLastClickedFile = null;
        
        // 清理移动端头部图标
        this.cleanupMobileHeaderIcons();

        // 清理文件夹计数 MutationObserver
        if (this._folderCountObserver) {
            this._folderCountObserver.disconnect();
            this._folderCountObserver = null;
        }
        // 清理 AI 标识
        if (this._aiBadgeObserver) {
            this._aiBadgeObserver.disconnect();
            this._aiBadgeObserver = null;
        }
        clearTimeout(this._aiBadgeTimer);
        document.querySelectorAll('.laofan-ai-badge').forEach(el => el.remove());
        // 清理 body class
        document.body.removeClass('laofan-show-all-count');
        document.body.removeClass('laofan-count-no-bg');
        // 清理文件夹计数徽章
        document.querySelectorAll('.nav-folder-title[data-count]').forEach(el => {
            el.removeAttribute('data-count');
        });
        document.querySelectorAll('.nav-folder-title[data-new-count]').forEach(el => {
            el.removeAttribute('data-new-count');
        });
        // 清理单文件新增标记
        document.querySelectorAll('.nav-file-title[data-new-file]').forEach(el => {
            el.removeAttribute('data-new-file');
        });
        if (this._unreadTrackingStarted) void this.saveCache();
        // 清理所有定时器，防止卸载后回调仍触发
        if (this._viewCountSaveTimer) {
            clearTimeout(this._viewCountSaveTimer);
            this._viewCountSaveTimer = null;
            this.saveCache();
        }
        clearTimeout(this.htmlExplorerClickTimer);
        clearTimeout(this._explorerStatsTimer);
        clearTimeout(this._versionSaveTimer);
        clearTimeout(this._tagCountTimer);
        clearTimeout(this._folderCountTimer);
        clearTimeout(this._vaultRefreshTimer);
    }
}

class LaofanPluginSettingTab extends PluginSettingTab {
    constructor(app, plugin) {
        super(app, plugin);
        this.plugin = plugin;
        this.activeTab = 'basic';
    }

    display() {
        const { containerEl } = this;
        containerEl.empty();

        const tabs = [
            { id: 'basic', name: '基本设置', icon: 'settings' },
            { id: 'sidebar', name: '侧边栏', icon: 'layout-sidebar' },
            { id: 'import', name: '导入笔记', icon: 'download' },
            { id: 'douyin', name: '抖音下载', icon: 'video' },
            { id: 'shortcut', name: '快捷键', icon: 'keyboard' },
            { id: 'features', name: '功能开关', icon: 'toggle-left' },
            { id: 'debug', name: '调试', icon: 'bug' }
        ];

        const tabsEl = containerEl.createDiv({ cls: 'laofan-settings-tabs' });
        tabs.forEach(tab => {
            const tabEl = tabsEl.createDiv({ cls: 'laofan-settings-tab' });
            if (tab.id === this.activeTab) tabEl.addClass('laofan-settings-tab--active');
            tabEl.createEl('span', { cls: 'laofan-settings-tab-icon', text: this.getIconEmoji(tab.icon) });
            tabEl.createEl('span', { cls: 'laofan-settings-tab-text', text: tab.name });
            tabEl.addEventListener('click', () => {
                this.activeTab = tab.id;
                this.display();
            });
        });

        const contentEl = containerEl.createDiv({ cls: 'laofan-settings-content' });

        switch (this.activeTab) {
            case 'basic':
                this.renderBasicTab(contentEl);
                break;
            case 'sidebar':
                this.renderSidebarTab(contentEl);
                break;
            case 'import':
                this.renderImportTab(contentEl);
                break;
            case 'douyin':
                this.renderDouyinSettings(contentEl);
                break;
            case 'shortcut':
                this.renderShortcutTab(contentEl);
                break;
            case 'features':
                this.renderFeaturesTab(contentEl);
                break;
            case 'debug':
                this.renderDebugTab(contentEl);
                break;
        }
    }

    getIconEmoji(icon) {
        const icons = {
            'settings': '⚙️',
            'layout-sidebar': '📑',
            'download': '📥',
            'video': '🎵',
            'keyboard': '⌨️',
            'toggle-left': '🔌',
            'bug': '🐛'
        };
        return icons[icon] || '⚙️';
    }

    createFolderSelector(containerEl, { name, desc, value, onChange, placeholder }) {
        const setting = new Setting(containerEl).setName(name).setDesc(desc);
        const controlEl = setting.controlEl;
        controlEl.style.position = 'relative';
        controlEl.style.display = 'flex';
        controlEl.style.alignItems = 'center';
        controlEl.style.gap = '4px';
        controlEl.style.overflow = 'visible';
        setting.settingEl.style.overflow = 'visible';

        const inputWrapper = controlEl.createDiv({ cls: 'laofan-settings-folder-wrapper' });
        inputWrapper.style.position = 'relative';

        const input = inputWrapper.createEl('input', {
            type: 'text',
            cls: 'laofan-settings-folder-input',
            attr: { placeholder: placeholder || '点击选择或输入...' }
        });
        input.value = value || '';
        input.style.width = '200px';

        const dropdown = inputWrapper.createEl('div', { cls: 'laofan-settings-folder-dropdown' });
        dropdown.style.display = 'none';

        const btn = controlEl.createEl('button', { cls: 'laofan-settings-folder-btn' });
        btn.style.display = 'none';

        const getFoldersList = () => {
            const folders = new Set();
            this.app.vault.getAllLoadedFiles()
                .filter(f => f instanceof TFolder && f.path !== '/' && f.path !== '.')
                .forEach(f => {
                    if (f.path.split('/').length <= 3) folders.add(f.path);
                });
            return Array.from(folders).sort((a, b) => {
                const ap = a.split('/'), bp = b.split('/');
                for (let i = 0; i < Math.min(ap.length, bp.length); i++) {
                    if (ap[i] !== bp[i]) return ap[i].localeCompare(bp[i], 'zh');
                }
                return ap.length - bp.length;
            });
        };

        const updateBtn = () => {
            const val = input.value.trim();
            const exists = val === '/' || val === '' || this.app.vault.getAbstractFileByPath(val) !== null;
            btn.textContent = exists ? '保存' : '新建';
            btn.style.display = exists ? 'none' : 'inline-block';
        };
        updateBtn();

        const renderDropdown = (filter = '') => {
            dropdown.empty();
            const folders = getFoldersList();
            const filtered = filter ? folders.filter(f => f.toLowerCase().includes(filter.toLowerCase())) : folders;

            const rootItem = dropdown.createDiv({ cls: 'laofan-settings-folder-item' });
            rootItem.textContent = '/ (根目录)';
            rootItem.addEventListener('click', () => {
                input.value = '/';
                onChange('/');
                dropdown.style.display = 'none';
                updateBtn();
            });

            filtered.forEach(folder => {
                const depth = folder.split('/').length - 1;
                if (depth > 2) return;
                const item = dropdown.createDiv({ cls: 'laofan-settings-folder-item' });
                item.textContent = folder;
                if (folder === input.value.trim()) item.style.background = 'var(--background-modifier-hover)';
                item.addEventListener('click', () => {
                    input.value = folder;
                    onChange(folder);
                    dropdown.style.display = 'none';
                    updateBtn();
                });
            });

            if (filtered.length === 0 && filter) {
                const empty = dropdown.createDiv({ cls: 'laofan-settings-folder-item' });
                empty.style.color = 'var(--text-muted)';
                empty.style.cursor = 'default';
                empty.textContent = '无匹配目录，输入后点击"新建"创建';
            }
        };

        input.addEventListener('focus', () => { renderDropdown(input.value); dropdown.style.display = 'block'; });
        input.addEventListener('input', () => {
            onChange(input.value.trim());
            renderDropdown(input.value);
            dropdown.style.display = 'block';
            updateBtn();
        });
        // 清理上一次的同级全局监听器（避免 display() 重复调用时累积）
        if (inputWrapper._docClickListener) {
            document.removeEventListener('click', inputWrapper._docClickListener);
        }
        inputWrapper._docClickListener = (e) => {
            if (!inputWrapper.contains(e.target)) dropdown.style.display = 'none';
        };
        document.addEventListener('click', inputWrapper._docClickListener);
        btn.addEventListener('click', async () => {
            const folderPath = input.value.trim();
            if (!folderPath || folderPath === '/') return;
            if (!this.app.vault.getAbstractFileByPath(folderPath)) {
                try {
                    const parts = folderPath.split('/');
                    let currentPath = '';
                    for (const part of parts) {
                        currentPath = currentPath ? `${currentPath}/${part}` : part;
                        if (!this.app.vault.getAbstractFileByPath(currentPath)) {
                            await this.app.vault.createFolder(currentPath);
                        }
                    }
                    new Notice(`已创建目录：${folderPath}`, 2000);
                } catch (e) {
                    new Notice('创建文件夹失败：' + e.message, 3000);
                    return;
                }
            }
            onChange(folderPath);
            updateBtn();
        });
    }

    renderBasicTab(containerEl) {
        new Setting(containerEl)
            .setName('自动滚动到当前笔记')
            .setDesc('打开笔记列表时，自动滚动到当前打开的笔记位置')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.autoScrollToActiveNote)
                .onChange(async (value) => {
                    this.plugin.settings.autoScrollToActiveNote = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('显示缩略图')
            .setDesc('在笔记列表中显示图片和文件的缩略图')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.showThumbnails)
                .onChange(async (value) => {
                    this.plugin.settings.showThumbnails = value;
                    await this.plugin.saveSettings();
                    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                    leaves.forEach(leaf => {
                        if (leaf.view instanceof NotesListView) {
                            leaf.view.renderList();
                        }
                    });
                }));

        new Setting(containerEl)
            .setName('每个笔记最多显示的标签数量')
            .setDesc('设置每个笔记项中最多显示的标签数量（默认：3）')
            .addText(text => text
                .setPlaceholder('3')
                .setValue(String(this.plugin.settings.maxTagsDisplay))
                .onChange(async (value) => {
                    const numValue = parseInt(value);
                    if (!isNaN(numValue) && numValue > 0) {
                        this.plugin.settings.maxTagsDisplay = numValue;
                        await this.plugin.saveSettings();
                        const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                        leaves.forEach(leaf => {
                            if (leaf.view instanceof NotesListView) {
                                leaf.view.renderList();
                            }
                        });
                    }
                }));

        new Setting(containerEl)
            .setName('显示时间提示')
            .setDesc('鼠标悬停在笔记项上时，显示创建时间和最后修改时间的提示')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.showTimeTooltip)
                .onChange(async (value) => {
                    this.plugin.settings.showTimeTooltip = value;
                    await this.plugin.saveSettings();
                    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                    leaves.forEach(leaf => {
                        if (leaf.view instanceof NotesListView) {
                            leaf.view.renderList();
                        }
                    });
                }));

        new Setting(containerEl)
            .setName('始终聚焦当前标签页')
            .setDesc('启用后，笔记会在同一个标签页打开；如果标签页被关闭，下次点击会在新标签页打开。Ctrl+点击可强制在新标签页打开。')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.alwaysFocusCurrentTab)
                .onChange(async (value) => {
                    this.plugin.settings.alwaysFocusCurrentTab = value;
                    await this.plugin.saveSettings();
                    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                    leaves.forEach(leaf => {
                        if (leaf.view instanceof NotesListView) {
                            leaf.view.updateSettings(this.plugin.settings);
                        }
                    });
                }));

        new Setting(containerEl)
            .setName('启用删除附件提示')
            .setDesc('删除包含附件的笔记时，显示确认对话框询问是否同时删除附件')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableDeleteAttachmentPrompt)
                .onChange(async (value) => {
                    this.plugin.settings.enableDeleteAttachmentPrompt = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('启用删除文件夹提示')
            .setDesc('删除包含笔记的文件夹时，显示确认对话框询问删除方式（只删除文件夹或删除全部笔记/附件）')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableDeleteFolderPrompt)
                .onChange(async (value) => {
                    this.plugin.settings.enableDeleteFolderPrompt = value;
                    await this.plugin.saveSettings();
                }));

        // 排除目录设置
        new Setting(containerEl)
            .setName('笔记列表排除目录')
            .setHeading();
        containerEl.createEl('p', { text: '选择要在笔记列表中排除的目录，这些目录下的笔记不会显示在列表中。' });

        const excludeContainer = containerEl.createDiv({ cls: 'laofan-exclude-folders-container' });

        const renderExcludeFolders = () => {
            excludeContainer.empty();
            const excluded = this.plugin.settings.excludeFolders || [];

            if (excluded.length > 0) {
                const chipsEl = excludeContainer.createDiv({ cls: 'laofan-exclude-chips' });
                excluded.forEach((folder, idx) => {
                    const chip = chipsEl.createEl('span', { cls: 'laofan-exclude-chip' });
                    chip.createSpan({ text: folder });
                    const removeBtn = chip.createEl('span', { cls: 'laofan-exclude-chip-remove', text: '×' });
                    removeBtn.addEventListener('click', async () => {
                        this.plugin.settings.excludeFolders.splice(idx, 1);
                        await this.plugin.saveSettings();
                        renderExcludeFolders();
                        // 刷新笔记列表
                        const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                        leaves.forEach(leaf => {
                            if (leaf.view instanceof NotesListView) leaf.view.renderList();
                        });
                    });
                });
            }

            // 目录选择器
            const selectRow = excludeContainer.createDiv({ cls: 'laofan-exclude-select-row' });
            const inputWrapper = selectRow.createDiv({ cls: 'laofan-settings-folder-wrapper' });
            inputWrapper.style.position = 'relative';

            const excInput = inputWrapper.createEl('input', {
                type: 'text',
                cls: 'laofan-settings-folder-input',
                attr: { placeholder: '点击选择或输入要排除的目录...' }
            });
            excInput.style.width = '200px';

            const excDropdown = inputWrapper.createEl('div', { cls: 'laofan-settings-folder-dropdown' });
            excDropdown.style.display = 'none';

            const addBtn = selectRow.createEl('button', { text: '添加', cls: 'laofan-settings-folder-btn' });
            addBtn.style.display = 'inline-block';

            const getExcFoldersList = () => {
                const folders = new Set();
                this.app.vault.getAllLoadedFiles()
                    .filter(f => f instanceof TFolder && f.path !== '/' && f.path !== '.')
                    .forEach(f => {
                        if (f.path.split('/').length <= 3) folders.add(f.path);
                    });
                return Array.from(folders).sort((a, b) => {
                    const ap = a.split('/'), bp = b.split('/');
                    for (let i = 0; i < Math.min(ap.length, bp.length); i++) {
                        if (ap[i] !== bp[i]) return ap[i].localeCompare(bp[i], 'zh');
                    }
                    return ap.length - bp.length;
                });
            };

            const renderExcDropdown = (filter = '') => {
                excDropdown.empty();
                const folders = getExcFoldersList();
                const filtered = filter ? folders.filter(f => f.toLowerCase().includes(filter.toLowerCase())) : folders;
                const currentExcluded = this.plugin.settings.excludeFolders || [];

                filtered.forEach(folder => {
                    const depth = folder.split('/').length - 1;
                    if (depth > 2) return;
                    if (currentExcluded.includes(folder)) return; // 已排除的不显示
                    const item = excDropdown.createDiv({ cls: 'laofan-settings-folder-item' });
                    item.textContent = folder;
                    item.addEventListener('click', () => {
                        excInput.value = folder;
                        excDropdown.style.display = 'none';
                    });
                });

                if (filtered.length === 0 && filter) {
                    const empty = excDropdown.createDiv({ cls: 'laofan-settings-folder-item' });
                    empty.style.color = 'var(--text-muted)';
                    empty.style.cursor = 'default';
                    empty.textContent = '无匹配目录';
                }
            };

            excInput.addEventListener('focus', () => { renderExcDropdown(excInput.value); excDropdown.style.display = 'block'; });
            excInput.addEventListener('input', () => { renderExcDropdown(excInput.value); excDropdown.style.display = 'block'; });
            // 清理上一次的全局监听器（避免 display() 重复调用时累积）
            if (inputWrapper._excDocClickListener) {
                document.removeEventListener('click', inputWrapper._excDocClickListener);
            }
            inputWrapper._excDocClickListener = (e) => {
                if (!inputWrapper.contains(e.target)) excDropdown.style.display = 'none';
            };
            document.addEventListener('click', inputWrapper._excDocClickListener);

            addBtn.addEventListener('click', async () => {
                const folderPath = excInput.value.trim();
                if (!folderPath) return;
                if (!this.plugin.settings.excludeFolders) this.plugin.settings.excludeFolders = [];
                if (this.plugin.settings.excludeFolders.includes(folderPath)) {
                    new Notice('该目录已在排除列表中', 2000);
                    return;
                }
                this.plugin.settings.excludeFolders.push(folderPath);
                await this.plugin.saveSettings();
                excInput.value = '';
                renderExcludeFolders();
                const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
                leaves.forEach(leaf => {
                    if (leaf.view instanceof NotesListView) leaf.view.renderList();
                });
                new Notice(`已排除目录：${folderPath}`, 2000);
            });
        };
        renderExcludeFolders();
    }

    renderSidebarTab(containerEl) {
        new Setting(containerEl)
            .setName('显示侧边栏图标')
            .setDesc('在 Obsidian 左侧边栏显示 Laofan 图标，点击可快速打开笔记列表')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.showRibbonIcon)
                .onChange(async (value) => {
                    this.plugin.settings.showRibbonIcon = value;
                    await this.plugin.saveSettings();
                    this.plugin.updateRibbonIcon(value);
                }));

    }

    renderImportTab(containerEl) {
        // 1. DeepSeek API Key
        new Setting(containerEl)
            .setName('DeepSeek API Key')
            .setDesc('用于 AI 智能推荐关联笔记、标签建议和网页内容分析。获取地址: platform.deepseek.com')
            .addText(text => text
                .setPlaceholder('sk-...')
                .setValue(this.plugin.settings.deepseekApiKey)
                .onChange(async (value) => {
                    this.plugin.settings.deepseekApiKey = value.trim();
                    await this.plugin.saveSettings();
                }));

        // 2. 清除 AI 缓存
        new Setting(containerEl)
            .setName('清除 AI 缓存')
            .setDesc(`清除所有 AI 推荐缓存（当前缓存 ${Object.keys(this.plugin.aiCache).length} 条）`)
            .addButton(button => button
                .setButtonText('清除')
                .setWarning()
                .onClick(async () => {
                    this.plugin.aiCache = {};
                    await this.plugin.saveSettings();
                    new Notice('AI 缓存已清除', 2000);
                    this.display();
                }));

        // 3. AI 统计
        const tokensInfo = containerEl.createDiv({ cls: 'laofan-settings-info' });
        tokensInfo.innerHTML = `<strong>📊 AI 统计</strong><br>累计消耗 Tokens: ${this.plugin.aiTotalTokens || 0}`;

        // 4. 标签芯片默认显示数量
        new Setting(containerEl)
            .setName('标签芯片默认显示数量')
            .setDesc('网页导入弹窗中，默认显示使用频率最高的标签数量（默认：5）')
            .addText(text => text
                .setPlaceholder('5')
                .setValue(String(this.plugin.settings.webImportMaxTags || 5))
                .onChange(async (value) => {
                    const numValue = parseInt(value);
                    if (!isNaN(numValue) && numValue > 0) {
                        this.plugin.settings.webImportMaxTags = numValue;
                        await this.plugin.saveSettings();
                    }
                }));

        // 5. 网页导入默认下载图片
        const downloadSetting = new Setting(containerEl)
            .setName('网页导入默认下载图片')
            .setDesc('默认是否下载图片到本地 media 文件夹')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.webImportDownloadImages || false)
                .onChange(async (value) => {
                    this.plugin.settings.webImportDownloadImages = value;
                    await this.plugin.saveSettings();
                    mediaLocationRow.style.display = value ? '' : 'none';
                }));

        // 附件存放位置（跟随下载开关显示/隐藏）
        const mediaLocationRow = containerEl.createDiv();
        mediaLocationRow.style.display = this.plugin.settings.webImportDownloadImages ? '' : 'none';

        const mediaLocationSetting = new Setting(mediaLocationRow)
            .setName('附件存放位置')
            .setDesc('下载的图片/视频保存到哪里');

        const mediaLocationSelect = mediaLocationSetting.controlEl.createEl('select', { cls: 'dropdown' });
        [
            { value: 'root', text: '仓库的根目录' },
            { value: 'current', text: '当前文件所在的文件夹' },
            { value: 'folder', text: '指定的附件文件夹' }
        ].forEach(opt => {
            const option = mediaLocationSelect.createEl('option', { value: opt.value, text: opt.text });
            if (opt.value === (this.plugin.settings.webImportMediaLocation || 'current')) {
                option.selected = true;
            }
        });

        // 指定文件夹的输入框（仅 folder 模式显示）
        const folderInputRow = mediaLocationRow.createDiv();
        folderInputRow.style.display = (this.plugin.settings.webImportMediaLocation || 'current') === 'folder' ? '' : 'none';
        folderInputRow.style.paddingLeft = '18px';
        folderInputRow.style.marginTop = '4px';

        const folderInputWrapper = folderInputRow.createDiv({ cls: 'laofan-settings-folder-wrapper' });
        folderInputWrapper.style.position = 'relative';
        const folderTextInput = folderInputWrapper.createEl('input', {
            type: 'text',
            cls: 'laofan-settings-folder-input',
            attr: { placeholder: '点击选择或输入附件文件夹...' }
        });
        folderTextInput.value = this.plugin.settings.webImportMediaFolder || '';
        folderTextInput.style.width = '220px';

        const folderTextDropdown = folderInputWrapper.createEl('div', { cls: 'laofan-settings-folder-dropdown' });
        folderTextDropdown.style.display = 'none';

        const folderSaveBtn = folderInputRow.createEl('button', { cls: 'laofan-settings-folder-btn' });
        folderSaveBtn.style.marginLeft = '4px';
        const updateFolderSaveBtn = () => {
            const val = folderTextInput.value.trim();
            const exists = val === '' || this.app.vault.getAbstractFileByPath(val) !== null;
            folderSaveBtn.textContent = exists ? '' : '新建';
            folderSaveBtn.style.display = exists ? 'none' : 'inline-block';
        };
        updateFolderSaveBtn();

        const renderMediaFolderDropdown = (filter = '') => {
            folderTextDropdown.empty();
            const allFolders = new Set();
            this.app.vault.getAllLoadedFiles()
                .filter(f => f instanceof TFolder && f.path !== '/' && f.path !== '.')
                .forEach(f => { if (f.path.split('/').length <= 3) allFolders.add(f.path); });
            const folders = Array.from(allFolders).sort((a, b) => {
                const ap = a.split('/'), bp = b.split('/');
                for (let i = 0; i < Math.min(ap.length, bp.length); i++) {
                    if (ap[i] !== bp[i]) return ap[i].localeCompare(bp[i], 'zh');
                }
                return ap.length - bp.length;
            });
            const filtered = filter ? folders.filter(f => f.toLowerCase().includes(filter.toLowerCase())) : folders;

            const rootItem = folderTextDropdown.createDiv({ cls: 'laofan-settings-folder-item' });
            rootItem.textContent = '/ (根目录)';
            rootItem.addEventListener('click', () => {
                folderTextInput.value = '/';
                this.plugin.settings.webImportMediaFolder = '/';
                this.plugin.saveSettings();
                folderTextDropdown.style.display = 'none';
                updateFolderSaveBtn();
            });

            filtered.forEach(folder => {
                const depth = folder.split('/').length - 1;
                if (depth > 2) return;
                const item = folderTextDropdown.createDiv({ cls: 'laofan-settings-folder-item' });
                item.textContent = folder;
                if (folder === folderTextInput.value.trim()) item.style.background = 'var(--background-modifier-hover)';
                item.addEventListener('click', () => {
                    folderTextInput.value = folder;
                    this.plugin.settings.webImportMediaFolder = folder;
                    this.plugin.saveSettings();
                    folderTextDropdown.style.display = 'none';
                    updateFolderSaveBtn();
                });
            });

            if (filtered.length === 0 && filter) {
                const empty = folderTextDropdown.createDiv({ cls: 'laofan-settings-folder-item' });
                empty.style.color = 'var(--text-muted)';
                empty.style.cursor = 'default';
                empty.textContent = '无匹配目录，输入后点击"新建"创建';
            }
        };

        folderTextInput.addEventListener('focus', () => { renderMediaFolderDropdown(folderTextInput.value); folderTextDropdown.style.display = 'block'; });
        folderTextInput.addEventListener('input', () => {
            this.plugin.settings.webImportMediaFolder = folderTextInput.value.trim();
            this.plugin.saveSettings();
            renderMediaFolderDropdown(folderTextInput.value);
            folderTextDropdown.style.display = 'block';
            updateFolderSaveBtn();
        });
        // 点击外部关闭下拉（清理旧监听器，避免累积）
        if (this._mediaFolderDocHandler) {
            document.removeEventListener('click', this._mediaFolderDocHandler);
        }
        this._mediaFolderDocHandler = (e) => {
            if (!folderInputWrapper.contains(e.target)) folderTextDropdown.style.display = 'none';
        };
        document.addEventListener('click', this._mediaFolderDocHandler);
        folderSaveBtn.addEventListener('click', async () => {
            const folderPath = folderTextInput.value.trim();
            if (!folderPath || folderPath === '/') return;
            if (!this.app.vault.getAbstractFileByPath(folderPath)) {
                try {
                    const parts = folderPath.split('/');
                    let currentPath = '';
                    for (const part of parts) {
                        currentPath = currentPath ? `${currentPath}/${part}` : part;
                        if (!this.app.vault.getAbstractFileByPath(currentPath)) {
                            await this.app.vault.createFolder(currentPath);
                        }
                    }
                    new Notice(`已创建目录：${folderPath}`, 2000);
                } catch (e) {
                    new Notice('创建文件夹失败：' + e.message, 3000);
                    return;
                }
            }
            this.plugin.settings.webImportMediaFolder = folderPath;
            await this.plugin.saveSettings();
            updateFolderSaveBtn();
        });

        mediaLocationSelect.addEventListener('change', async () => {
            this.plugin.settings.webImportMediaLocation = mediaLocationSelect.value;
            await this.plugin.saveSettings();
            folderInputRow.style.display = mediaLocationSelect.value === 'folder' ? '' : 'none';
        });

        // 7. 网页导入默认文件夹
        this.createFolderSelector(containerEl, {
            name: '网页导入默认文件夹',
            desc: '提取视频笔记文章时，默认保存到的文件夹路径（点击列出已有目录，支持最多3级）',
            value: this.plugin.settings.webImportDefaultFolder || '',
            placeholder: 'Web Import',
            onChange: async (val) => {
                this.plugin.settings.webImportDefaultFolder = val;
                await this.plugin.saveSettings();
            }
        });

        new Setting(containerEl)
            .setName('预设标签管理')
            .setHeading();
        containerEl.createEl('p', { text: '添加、编辑或删除预设标签。使用上/下箭头调整顺序。' });
        
        if (!this.plugin.settings.webImportPresetTags) {
            this.plugin.settings.webImportPresetTags = ['工作相关', '生活相关', '旅游攻略', '个人成长'];
        }
        
        this.plugin.settings.webImportPresetTags.forEach((tag, index) => {
            const setting = new Setting(containerEl)
                .setName(`标签 ${index + 1}`)
                .addText(text => text
                    .setValue(tag)
                    .onChange(async (value) => {
                        this.plugin.settings.webImportPresetTags[index] = value.trim();
                        await this.plugin.saveSettings();
                    }));
            
            setting.addButton(button => button
                .setIcon('arrow-up')
                .setTooltip('上移')
                .setDisabled(index === 0)
                .onClick(async () => {
                    if (index > 0) {
                        [this.plugin.settings.webImportPresetTags[index], this.plugin.settings.webImportPresetTags[index - 1]] =
                            [this.plugin.settings.webImportPresetTags[index - 1], this.plugin.settings.webImportPresetTags[index]];
                        await this.plugin.saveSettings();
                        this.display();
                    }
                }));
            
            setting.addButton(button => button
                .setIcon('arrow-down')
                .setTooltip('下移')
                .setDisabled(index === this.plugin.settings.webImportPresetTags.length - 1)
                .onClick(async () => {
                    if (index < this.plugin.settings.webImportPresetTags.length - 1) {
                        [this.plugin.settings.webImportPresetTags[index], this.plugin.settings.webImportPresetTags[index + 1]] =
                            [this.plugin.settings.webImportPresetTags[index + 1], this.plugin.settings.webImportPresetTags[index]];
                        await this.plugin.saveSettings();
                        this.display();
                    }
                }));
            
            setting.addButton(button => button
                .setButtonText('删除')
                .onClick(async () => {
                    this.plugin.settings.webImportPresetTags.splice(index, 1);
                    await this.plugin.saveSettings();
                    this.display();
                }));
        });
        
        new Setting(containerEl)
            .addButton(button => button
                .setButtonText('添加标签')
                .onClick(async () => {
                    this.plugin.settings.webImportPresetTags.push('新标签');
                    await this.plugin.saveSettings();
                    this.display();
                }));
    }

    // === 抖音后端设置 ===
    renderDouyinSettings(containerEl) {
        containerEl.createEl('h3', { text: '🎵 抖音视频下载' });
        
        const hint = containerEl.createEl('p', { cls: 'douyin-settings-hint' });
        hint.textContent = '需先启动本地后端 obsidian-content-capture-backend（python web/app.py）';
        
        // 状态指示
        const statusEl = containerEl.createDiv({ cls: 'douyin-settings-status' });
        statusEl.id = 'laofan-douyin-settings-status';
        (async () => {
            try {
                const ok = await this.plugin.checkDouyinBackend();
                if (ok) {
                    const url = this.plugin.settings.douyinServerUrl;
                    statusEl.innerHTML = `● 已连接（<a href="${url}" target="_blank" class="douyin-status-link">${url}</a>）`;
                } else {
                    statusEl.textContent = '● 未连接 — 请运行 python web/app.py';
                    statusEl.classList.add('is-disconnected');
                }
            } catch (e) {
                statusEl.textContent = '● 未连接';
                statusEl.classList.add('is-disconnected');
            }
        })();
        
        // 后端地址
        new Setting(containerEl)
            .setName('后端地址')
            .setDesc('默认 http://127.0.0.1:5050')
            .addText(text => text
                .setPlaceholder('http://127.0.0.1:5050')
                .setValue(this.plugin.settings.douyinServerUrl)
                .onChange(async (value) => {
                    this.plugin.settings.douyinServerUrl = value.trim();
                    await this.plugin.saveSettings();
                }));
        
        // Whisper 模型
        new Setting(containerEl)
            .setName('Whisper 模型')
            .setDesc('仅视频转写时使用')
            .addDropdown(dropdown => dropdown
                .addOption('tiny', 'tiny')
                .addOption('base', 'base')
                .addOption('small', 'small')
                .addOption('medium', 'medium')
                .addOption('large-v2', 'large-v2')
                .addOption('large-v3', 'large-v3')
                .setValue(this.plugin.settings.douyinWhisperModel)
                .onChange(async (value) => {
                    this.plugin.settings.douyinWhisperModel = value;
                    await this.plugin.saveSettings();
                }));
        
        // 笔记文件夹
        this.createFolderSelector(containerEl, {
            name: '笔记文件夹',
            desc: '抖音笔记存放目录',
            value: this.plugin.settings.douyinNoteFolder,
            placeholder: 'Douyin',
            onChange: async (val) => {
                this.plugin.settings.douyinNoteFolder = val;
                await this.plugin.saveSettings();
            }
        });
        
        // 附件文件夹
        new Setting(containerEl)
            .setName('附件文件夹')
            .setDesc('抖音视频/图片附件在 vault 中的存放路径')
            .addText(text => text
                .setPlaceholder('attachments/douyin')
                .setValue(this.plugin.settings.douyinAttachmentFolder)
                .onChange(async (value) => {
                    this.plugin.settings.douyinAttachmentFolder = value.trim();
                    await this.plugin.saveSettings();
                }));
        
        // 嵌入视频
        new Setting(containerEl)
            .setName('嵌入视频')
            .setDesc('关闭则笔记内仅显示下载链接')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.douyinEmbedVideo)
                .onChange(async (value) => {
                    this.plugin.settings.douyinEmbedVideo = value;
                    await this.plugin.saveSettings();
                }));
        
        // 创建后打开笔记
        new Setting(containerEl)
            .setName('创建后打开笔记')
            .setDesc('')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.douyinOpenNoteAfterCreate)
                .onChange(async (value) => {
                    this.plugin.settings.douyinOpenNoteAfterCreate = value;
                    await this.plugin.saveSettings();
                }));
        
        // 检查连接按钮
        new Setting(containerEl)
            .addButton(button => button
                .setButtonText('检查后端连接')
                .onClick(async () => {
                    const statusEl2 = document.getElementById('laofan-douyin-settings-status');
                    if (statusEl2) statusEl2.textContent = '正在检查...';
                    const ok = await this.plugin.checkDouyinBackend();
                    if (ok) {
                        new Notice('抖音后端连接正常', 2000);
                        if (statusEl2) {
                            const url = this.plugin.settings.douyinServerUrl;
                            statusEl2.innerHTML = `● 已连接（<a href="${url}" target="_blank" class="douyin-status-link">${url}</a>）`;
                            statusEl2.classList.remove('is-disconnected');
                        }
                    } else {
                        new Notice('抖音后端连接失败，请确认服务是否启动', 3000);
                        if (statusEl2) {
                            statusEl2.textContent = '● 未连接 — 请运行 python web/app.py';
                            statusEl2.classList.add('is-disconnected');
                        }
                    }
                }));
    }

    // === 快捷键设置 ===
    renderShortcutTab(containerEl) {
        const pluginId = 'laofan';
        
        // 定义所有命令列表（ID、名称、图标emoji）
        const allCommands = [
            { id: 'open-notes-list', name: '笔记列表', icon: '📋' },
            { id: 'open-html-list', name: 'HTML 列表', icon: '🌐' },
            { id: 'open-settings', name: '打开设置', icon: '⚙️' },
            { id: 'create-new-note', name: '创建笔记', icon: '📄' },
            { id: 'show-current-note-info', name: '查看笔记详情', icon: 'ℹ️' },
            { id: 'toggle-debug-panel', name: '切换调试面板', icon: '🐛' },
            { id: 'import-from-url', name: '提取视频笔记文章', icon: '📥' },
            { id: 'refresh-metadata-snapshot', name: '刷新元数据快照', icon: '🔄' },
            { id: 'file-cleanup', name: '文件清理', icon: '🗑️' },
            { id: 'dashboard', name: '知识仪表盘', icon: '📊' },
            { id: 'douyin-extract-video', name: '抖音 - 提取视频', icon: '🎵' },
            { id: 'douyin-extract-text', name: '抖音 - 提取文案', icon: '🎤' }
        ];
        
        // 应用已保存的菜单排序
        const savedOrder = this.plugin.settings.commandOrder || [];
        let sortedCommands = [...allCommands];
        if (savedOrder.length > 0) {
            const orderMap = {};
            savedOrder.forEach((id, idx) => { orderMap[id] = idx; });
            sortedCommands.sort((a, b) => {
                const ai = orderMap[a.id] ?? Infinity;
                const bi = orderMap[b.id] ?? Infinity;
                return ai - bi;
            });
        }
        
        // 搜索框
        const searchRow = containerEl.createDiv({ cls: 'laofan-shortcut-search-row' });
        const searchInput = searchRow.createEl('input', {
            type: 'search',
            cls: 'laofan-shortcut-search-input',
            attr: { placeholder: '搜索命令...', enterkeyhint: 'search' }
        });
        const clearBtn = searchRow.createDiv({ cls: 'laofan-shortcut-clear-btn' });
        clearBtn.textContent = '✕';
        clearBtn.style.display = 'none';
        clearBtn.addEventListener('click', () => {
            searchInput.value = '';
            clearBtn.style.display = 'none';
            renderList('');
        });
        searchInput.addEventListener('input', () => {
            clearBtn.style.display = searchInput.value ? '' : 'none';
            renderList(searchInput.value.trim().toLowerCase());
        });
        
        // 统计信息
        const infoRow = containerEl.createDiv({ cls: 'laofan-shortcut-info' });
        infoRow.createSpan({ text: `共 ${sortedCommands.length} 个命令，可点击快捷键进行设置` });
        
        // 命令列表容器
        const listContainer = containerEl.createDiv({ cls: 'laofan-shortcut-list' });
        
        const renderList = (filter) => {
            listContainer.empty();
            
            const filtered = filter
                ? sortedCommands.filter(c => c.name.toLowerCase().includes(filter) || c.id.toLowerCase().includes(filter))
                : sortedCommands;
            
            if (filtered.length === 0) {
                listContainer.createDiv({ text: '无匹配命令', cls: 'laofan-shortcut-empty' });
                return;
            }
            
            filtered.forEach((cmd, idx) => {
                const fullId = `${pluginId}:${cmd.id}`;
                const item = listContainer.createDiv({ cls: 'laofan-shortcut-item' });
                
                // 左：图标 + 名称 + 描述
                const info = item.createDiv({ cls: 'laofan-shortcut-item-info' });
                info.createSpan({ text: cmd.icon + '  ' + cmd.name, cls: 'laofan-shortcut-item-name' });
                
                // 中：快捷键显示/设置区
                const hotkeyWrapper = item.createDiv({ cls: 'laofan-shortcut-hotkey-wrapper' });
                
                // 获取当前快捷键
                let currentHotkeys = [];
                try {
                    const hm = this.app.hotkeyManager;
                    if (hm && typeof hm.getHotkeys === 'function') {
                        currentHotkeys = hm.getHotkeys(fullId) || [];
                    }
                } catch (e) {}
                
                if (currentHotkeys.length > 0) {
                    currentHotkeys.forEach(hk => {
                        const parts = [...(hk.modifiers || [])];
                        if (hk.key) parts.push(hk.key);
                        const badge = hotkeyWrapper.createEl('kbd', {
                            text: parts.join('+').replace('Mod', 'Ctrl'),
                            cls: 'laofan-shortcut-badge'
                        });
                    });
                } else {
                    hotkeyWrapper.createSpan({ text: '无', cls: 'laofan-shortcut-none' });
                }
                
                // 快捷键设置按钮（点击后进入记录状态）
                const setBtn = hotkeyWrapper.createEl('button', {
                    text: currentHotkeys.length > 0 ? '修改' : '设置',
                    cls: 'laofan-shortcut-set-btn'
                });
                setBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    // 打开 Obsidian 自带的快捷键设置
                    try {
                        const setting = this.app.setting;
                        setting.open();
                        setting.openTabById('hotkeys');
                        // 尝试聚焦搜索
                        setTimeout(() => {
                            const searchEl = document.querySelector('.hotkey-list-container .setting-hotkey-search-input');
                            if (searchEl) {
                                searchEl.value = cmd.name;
                                searchEl.dispatchEvent(new Event('input', { bubbles: true }));
                            }
                        }, 200);
                    } catch (e2) {
                        new Notice('请在设置 → 快捷键中设置', 2000);
                    }
                });
                
                // 右：排序按钮
                const sortBtns = item.createDiv({ cls: 'laofan-shortcut-sort-btns' });
                const upBtn = sortBtns.createEl('button', { text: '↑', cls: 'clickable-icon' });
                upBtn.title = '上移';
                upBtn.disabled = idx === 0;
                upBtn.addEventListener('click', () => {
                    const realIdx = sortedCommands.indexOf(cmd);
                    if (realIdx > 0) {
                        [sortedCommands[realIdx], sortedCommands[realIdx - 1]] = [sortedCommands[realIdx - 1], sortedCommands[realIdx]];
                        this.plugin.settings.commandOrder = sortedCommands.map(c => c.id);
                        this.plugin.saveSettings();
                        renderList(searchInput.value.trim().toLowerCase());
                    }
                });
                const downBtn = sortBtns.createEl('button', { text: '↓', cls: 'clickable-icon' });
                downBtn.title = '下移';
                downBtn.disabled = idx === filtered.length - 1;
                downBtn.addEventListener('click', () => {
                    const realIdx = sortedCommands.indexOf(cmd);
                    if (realIdx < sortedCommands.length - 1) {
                        [sortedCommands[realIdx], sortedCommands[realIdx + 1]] = [sortedCommands[realIdx + 1], sortedCommands[realIdx]];
                        this.plugin.settings.commandOrder = sortedCommands.map(c => c.id);
                        this.plugin.saveSettings();
                        renderList(searchInput.value.trim().toLowerCase());
                    }
                });
            });
        };
        
        renderList('');
    }

    renderFeaturesTab(containerEl) {
        containerEl.createEl('p', { text: '控制各功能模块的开关，关闭后对应功能将隐藏或禁用。修改后重启 Obsidian 生效。', cls: 'setting-item-description' });

        // ---- 笔记列表 ----
        containerEl.createDiv({ cls: 'laofan-settings-section-title' }).setText('📋 笔记列表');

        new Setting(containerEl)
            .setName('查看次数追踪')
            .setDesc('每次打开笔记自动计数，数据持久化到 laofan-cache.json，退出重开不丢失')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableViewCount)
                .onChange(async (value) => {
                    this.plugin.settings.enableViewCount = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('状态栏查看次数')
            .setDesc('底部状态栏显示当前笔记的查看次数（👁），点击可打开笔记详情侧边栏')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableStatusBar)
                .onChange(async (value) => {
                    this.plugin.settings.enableStatusBar = value;
                    await this.plugin.saveSettings();
                }));

        // ---- 文件夹计数设置 ----
        new Setting(containerEl)
            .setName('文件夹笔记计数')
            .setDesc('在文件资源管理器中每个文件夹旁显示笔记数量（替代 file-explorer-note-count）')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableFolderCount)
                .onChange(async (value) => {
                    this.plugin.settings.enableFolderCount = value;
                    await this.plugin.saveSettings();
                    new Notice('重启 Obsidian 后生效');
                }));

        new Setting(containerEl)
            .setName('折叠时也显示')
            .setDesc('即使文件夹已折叠，也显示笔记数量')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.folderCountShowAll)
                .onChange(async (value) => {
                    this.plugin.settings.folderCountShowAll = value;
                    await this.plugin.saveSettings();
                    if (value) {
                        document.body.addClass('laofan-show-all-count');
                    } else {
                        document.body.removeClass('laofan-show-all-count');
                    }
                }));

        new Setting(containerEl)
            .setName('添加根文件夹')
            .setDesc('在文件资源管理器中显示根目录及其笔记数量（默认 Obsidian 不显示根目录）')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.folderCountRootFolder)
                .onChange(async (value) => {
                    this.plugin.settings.folderCountRootFolder = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('无背景样式')
            .setDesc('关闭后徽章只显示文字颜色（与文件名同色），无圆角背景；开启后显示蓝色胶囊背景')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.folderCountNoBg)
                .onChange(async (value) => {
                    this.plugin.settings.folderCountNoBg = value;
                    await this.plugin.saveSettings();
                    if (value) {
                        document.body.addClass('laofan-count-no-bg');
                    } else {
                        document.body.removeClass('laofan-count-no-bg');
                    }
                }));

        new Setting(containerEl)
            .setName('显示未读笔记提示')
            .setDesc('文件夹显示未读数量，未读笔记持续高亮，打开后取消。未读状态会跨天和重启保留。')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableNewCount)
                .onChange(async (value) => {
                    this.plugin.settings.enableNewCount = value;
                    await this.plugin.saveSettings();
                    new Notice('重启 Obsidian 后生效');
                }));

        // ---- 文件清理设置 ----
        containerEl.createEl('h4', { text: '🧹 文件清理' });

        new Setting(containerEl)
            .setName('文件清理功能')
            .setDesc('在命令面板和右键菜单中显示"文件清理"功能（替代 file-cleaner-redux）')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableCleanup)
                .onChange(async (value) => {
                    this.plugin.settings.enableCleanup = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('排除文件夹')
            .setDesc('不扫描这些文件夹及其子文件夹');

        // 排除文件夹 - chip 标签样式
        const excludeContainer = containerEl.createDiv('laofan-exclude-folders-container');
        const excludeChips = excludeContainer.createDiv('laofan-exclude-chips');
        const excludeSearchWrap = excludeContainer.createDiv('laofan-exclude-search-wrap');
        const excludeInput = excludeSearchWrap.createEl('input', {
            cls: 'laofan-exclude-search-input',
            attr: { type: 'text', placeholder: '搜索或输入文件夹路径...' }
        });
        // 下拉框必须在 searchWrap 内部，才能用 position: absolute 正确定位
        const excludeDropdown = excludeSearchWrap.createDiv('laofan-exclude-dropdown');
        excludeDropdown.style.display = 'none';

        // 确保 settings 中有数组（修复 undefined 导致的丢失）
        if (!Array.isArray(this.plugin.settings.cleanupExcludeFolders)) {
            this.plugin.settings.cleanupExcludeFolders = [];
        }

        const saveExcludeFolders = async (folders) => {
            this.plugin.settings.cleanupExcludeFolders = [...folders];
            await this.plugin.saveSettings();
        };

        const renderChips = () => {
            excludeChips.empty();
            const folders = this.plugin.settings.cleanupExcludeFolders || [];
            folders.forEach(path => {
                const chip = excludeChips.createSpan('laofan-exclude-chip');
                chip.createSpan({ text: path });
                const removeBtn = chip.createSpan('laofan-exclude-chip-remove');
                removeBtn.textContent = '×';
                removeBtn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const current = this.plugin.settings.cleanupExcludeFolders || [];
                    await saveExcludeFolders(current.filter(f => f !== path));
                    renderChips();
                });
            });
        };

        const addFolder = async (path) => {
            const current = this.plugin.settings.cleanupExcludeFolders || [];
            if (!current.includes(path)) {
                await saveExcludeFolders([...current, path]);
                renderChips();
            }
            excludeInput.value = '';
            excludeDropdown.style.display = 'none';
        };

        // 搜索筛选 vault 中的文件夹（按自然层级排序：浅层在前，同层按字母）
        const getAllFolders = () => {
            try {
                const root = this.app.vault.getRoot();
                const result = [];
                const walk = (folder) => {
                    for (const child of folder.children) {
                        if (child.children) { // TFolder
                            result.push(child.path);
                            walk(child);
                        }
                    }
                };
                walk(root);
                // 按深度优先 + 同层按中文排序，与文件列表一致
                return result.sort((a, b) => {
                    const aDepth = a.split('/').length;
                    const bDepth = b.split('/').length;
                    if (aDepth !== bDepth) return aDepth - bDepth;
                    return a.localeCompare(b, 'zh-CN');
                });
            } catch { return []; }
        };

        const showDropdown = (query) => {
            const allFolders = getAllFolders();
            const excluded = this.plugin.settings.cleanupExcludeFolders || [];
            const filtered = allFolders.filter(p =>
                (!query || p.toLowerCase().includes(query)) && !excluded.includes(p)
            ).slice(0, 15);

            excludeDropdown.empty();
            if (filtered.length === 0 && query) {
                const opt = excludeDropdown.createDiv('laofan-exclude-option');
                opt.textContent = `+ 添加 "${query}"`;
                opt.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                    addFolder(query);
                });
            } else {
                filtered.forEach(path => {
                    const opt = excludeDropdown.createDiv('laofan-exclude-option');
                    opt.textContent = path;
                    opt.addEventListener('mousedown', (e) => {
                        e.preventDefault();
                        addFolder(path);
                    });
                });
            }
            excludeDropdown.style.display = (filtered.length > 0 || query) ? 'block' : 'none';
        };

        excludeInput.addEventListener('input', () => {
            showDropdown(excludeInput.value.trim().toLowerCase());
        });

        excludeInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const val = excludeInput.value.trim();
                if (val) addFolder(val);
            }
            if (e.key === 'Escape') {
                excludeDropdown.style.display = 'none';
            }
        });

        excludeInput.addEventListener('focus', () => {
            showDropdown('');
        });

        // 点击外部关闭下拉（清理旧监听器，避免累积）
        if (this._excludeDocHandler) {
            document.removeEventListener('click', this._excludeDocHandler);
        }
        this._excludeDocHandler = (e) => {
            if (!excludeSearchWrap.contains(e.target)) {
                excludeDropdown.style.display = 'none';
            }
        };
        document.addEventListener('click', this._excludeDocHandler);

        renderChips();

        // ---- 排序按钮 ----
        new Setting(containerEl)
            .setName('排序按钮')
            .setDesc('搜索框旁显示排序按钮，支持按修改时间、创建时间、查看次数、名称排序')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableSortButton)
                .onChange(async (value) => {
                    this.plugin.settings.enableSortButton = value;
                    await this.plugin.saveSettings();
                }));

        // ---- 笔记详情侧边栏 ----
        containerEl.createDiv({ cls: 'laofan-settings-section-title' }).setText('📑 笔记详情侧边栏');

        new Setting(containerEl)
            .setName('笔记详情侧边栏')
            .setDesc('右侧边栏持久显示当前笔记的详细信息，切换笔记时自动更新')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableNoteInfoSidebar)
                .onChange(async (value) => {
                    this.plugin.settings.enableNoteInfoSidebar = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('笔记基本信息')
            .setDesc('显示总字符数、有效字数、创建时间、修改时间、查看次数、路径、标签')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableNoteInfo)
                .onChange(async (value) => {
                    this.plugin.settings.enableNoteInfo = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('存储详情')
            .setDesc('可视化存储占比进度条，显示笔记大小、附件数量和大小、总容量')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableStorageStats)
                .onChange(async (value) => {
                    this.plugin.settings.enableStorageStats = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('标签显示')
            .setDesc('侧边栏显示当前笔记的所有标签，每个标签显示关联笔记数量，点击跳转筛选')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableTagDisplay)
                .onChange(async (value) => {
                    this.plugin.settings.enableTagDisplay = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('双链显示')
            .setDesc('显示当前笔记的出链（链接到的笔记）和入链（哪些笔记链接了当前笔记），点击跳转')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableLinkDisplay)
                .onChange(async (value) => {
                    this.plugin.settings.enableLinkDisplay = value;
                    await this.plugin.saveSettings();
                }));

        // ---- 智能推荐 ----
        containerEl.createDiv({ cls: 'laofan-settings-section-title' }).setText('🤖 AI 智能双链笔记');

        new Setting(containerEl)
            .setName('相同标签推荐')
            .setDesc('自动扫描所有笔记，找出与当前笔记共享相同标签的其他笔记，按标签分组显示')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableSameTagRecommend)
                .onChange(async (value) => {
                    this.plugin.settings.enableSameTagRecommend = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('AI 智能推荐')
            .setDesc('接入 DeepSeek API，语义级分析笔记内容，推荐相关笔记和标签，支持自定义提示词')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableAISmartLinks)
                .onChange(async (value) => {
                    this.plugin.settings.enableAISmartLinks = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('全局已采纳标签')
            .setDesc('跨笔记保留已采纳的标签，切换笔记后仍显示，一键添加到当前笔记')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableGlobalAdoptedTags)
                .onChange(async (value) => {
                    this.plugin.settings.enableGlobalAdoptedTags = value;
                    await this.plugin.saveSettings();
                }));

        // ---- 元数据 ----
        containerEl.createDiv({ cls: 'laofan-settings-section-title' }).setText('📊 元数据快照');

        new Setting(containerEl)
            .setName('元数据快照')
            .setDesc('收集全库元数据，生成 metadata-vault.json 和自动化元数据快照.md，支持自动发现标签全景、趋势变化、知识网络、收件箱检测、插件活跃度')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableMetadataSnapshot)
                .onChange(async (value) => {
                    this.plugin.settings.enableMetadataSnapshot = value;
                    await this.plugin.saveSettings();
                }));

        const snapshotPathSetting = new Setting(containerEl)
            .setName('快照文件路径')
            .setDesc('设置元数据快照 Markdown 文件的保存路径（不含 .md 后缀）。当前路径：' + this.plugin.settings.metadataSnapshotPath)
            .addText(text => text
                .setPlaceholder(DEFAULT_METADATA_SNAPSHOT_PATH)
                .setValue(this.plugin.settings.metadataSnapshotPath)
                .onChange(async (value) => {
                    this.plugin.settings.metadataSnapshotPath = value;
                    await this.plugin.saveSettings();
                    // 动态更新描述文本，显示当前路径
                    const descEl = snapshotPathSetting.descEl;
                    if (descEl) {
                        descEl.textContent = '设置元数据快照 Markdown 文件的保存路径（不含 .md 后缀）。当前路径：' + (value || DEFAULT_METADATA_SNAPSHOT_PATH);
                    }
                    // 更新蓝色链接文本
                    const pathLink = containerEl.querySelector('.laofan-snapshot-path-link');
                    if (pathLink) {
                        const nameOnly = (value || DEFAULT_METADATA_SNAPSHOT_PATH).split('/').pop() + '.md';
                        pathLink.textContent = '📄 打开 ' + nameOnly;
                    }
                }));
        // 蓝色可点击链接
        const pathDesc = containerEl.createDiv({ cls: 'setting-item-description' });
        pathDesc.style.marginTop = '4px';
        const pathLink = pathDesc.createEl('a', {
            text: '📄 打开快照文件',
            href: '#',
            cls: 'laofan-snapshot-path-link',
        });
        pathLink.style.color = 'var(--text-accent)';
        pathLink.style.cursor = 'pointer';
        pathLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.plugin.openSnapshotFile();
        });

        new Setting(containerEl)
            .setName('每次打开时更新')
            .setDesc('开启后，每次启动 Obsidian 时自动更新元数据快照（受下方最小更新间隔约束）。关闭后恢复为每30天自动更新一次。')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.metadataSnapshotUpdateOnOpen)
                .onChange(async (value) => {
                    this.plugin.settings.metadataSnapshotUpdateOnOpen = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('最小更新间隔（小时）')
            .setDesc('每次打开更新时，如果距上次更新不足此小时数则跳过。默认 6 小时，设为 0 则每次打开都更新。')
            .addText(text => text
                .setPlaceholder('6')
                .setValue(String(this.plugin.settings.metadataSnapshotMinIntervalHours))
                .onChange(async (value) => {
                    const num = parseInt(value);
                    this.plugin.settings.metadataSnapshotMinIntervalHours = isNaN(num) || num < 0 ? 6 : num;
                    await this.plugin.saveSettings();
                }));

        // ---- 新增 5 维度设置 ----
        containerEl.createDiv({ cls: 'laofan-settings-section-title' }).setText('📊 快照扩展维度');

        new Setting(containerEl)
            .setName('🏷️ 标签全景')
            .setDesc('自动统计所有标签使用频率，检测无标签文件并建议标签')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableTagPanorama)
                .onChange(async (value) => {
                    this.plugin.settings.enableTagPanorama = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('📈 趋势对比')
            .setDesc('对比上次快照，显示文件夹/标签增长排行、停滞文件夹、创作节奏')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableTrendComparison)
                .onChange(async (value) => {
                    this.plugin.settings.enableTrendComparison = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('🔗 知识网络')
            .setDesc('检测枢纽笔记、孤立笔记、死链接、跨领域桥接笔记')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableKnowledgeNetwork)
                .onChange(async (value) => {
                    this.plugin.settings.enableKnowledgeNetwork = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('📥 收件箱检测')
            .setDesc('自动发现疑似收件箱文件夹，分析积压年龄分布')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableInboxDetection)
                .onChange(async (value) => {
                    this.plugin.settings.enableInboxDetection = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('🔌 插件活跃度')
            .setDesc('检测每个已启用插件的实际使用情况，发现可能不再需要的插件')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enablePluginActivity)
                .onChange(async (value) => {
                    this.plugin.settings.enablePluginActivity = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('🕐 活跃时段热力图')
            .setDesc('按文件修改时间统计活跃时段分布和一周活跃度')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableTimeHeatmap)
                .onChange(async (value) => {
                    this.plugin.settings.enableTimeHeatmap = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('🏚️ 沉睡笔记')
            .setDesc('检测 >30天未修改且无标签的文件，建议归档/打标签')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableSleepingNotes)
                .onChange(async (value) => {
                    this.plugin.settings.enableSleepingNotes = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('📈 查看热度变化')
            .setDesc('对比本周 vs 上周的笔记查看次数变化趋势')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.enableViewHeatmap)
                .onChange(async (value) => {
                    this.plugin.settings.enableViewHeatmap = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('收件箱手动指定')
            .setDesc('每行一个文件夹路径，留空则自动发现。例如：\n00-收件箱\n01-项目·进行中')
            .addTextArea(text => text
                .setPlaceholder('每行一个文件夹路径')
                .setValue(this.plugin.settings.inboxManualPaths)
                .onChange(async (value) => {
                    this.plugin.settings.inboxManualPaths = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('标签建议排除词')
            .setDesc('自动建议标签时忽略这些文件夹名（逗号分隔）')
            .addText(text => text
                .setPlaceholder('附件,assets,images,模板,template')
                .setValue(this.plugin.settings.tagSuggestionExclude)
                .onChange(async (value) => {
                    this.plugin.settings.tagSuggestionExclude = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('孤立笔记最小字节数')
            .setDesc('小于此值的文件不标记为孤立笔记')
            .addText(text => text
                .setPlaceholder('500')
                .setValue(String(this.plugin.settings.orphanMinSize))
                .onChange(async (value) => {
                    const num = parseInt(value);
                    this.plugin.settings.orphanMinSize = isNaN(num) || num < 1 ? 500 : num;
                    await this.plugin.saveSettings();
                }));
    }

    renderDebugTab(containerEl) {
        new Setting(containerEl)
            .setName('切换调试面板')
            .setDesc('在笔记列表底部显示调试信息面板')
            .addButton(button => button
                .setButtonText('打开调试面板')
                .onClick(() => {
                    const view = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0]?.view;
                    if (view) view.toggleDebugPanel();
                }));
    }
}

module.exports = LaofanPlugin;

